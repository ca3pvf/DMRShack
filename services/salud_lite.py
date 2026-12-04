#!/usr/bin/env python3
"""Salud del sistema de DMRShack (reemplaza a status-api.py, que depende de systemd).
  GET  /status                      LEDs de la tarjeta Sistema
  GET  /api/salud                   chequeos + eventos (mismo formato que en pcbox)
  POST /api/salud/eventos/borrar
  GET  /api/salud/qso-faltantes     QSO del log del hotspot que no están en el historial de Last Heard
  POST /api/salud/qso-recuperar     los inserta en el historial (antes guarda una copia en BAK)
Chequeos: hotspot en la red, API web del hotspot, internet, RAM y disco de este equipo.
Con SSH vinculado al hotspot: carga de la Pi, QSO en el historial y, si el hotspot tiene el grabador
(dmr-rec) instalado, su estado. Los eventos se guardan en salud.db (30 días, máx. 500)."""
import json, os, re, shutil, socket, sqlite3, subprocess, sys, threading, time, urllib.request
import psutil
from flask import Flask, jsonify

app = Flask(__name__)
BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HS_FILE = os.path.join(BASE, "hotspots.json")
SALUD_DB = os.path.join(BASE, "salud.db")
SSH_OPT = ["-o", "BatchMode=yes", "-o", "ConnectTimeout=6", "-o", "StrictHostKeyChecking=accept-new"]
RX_FULL = re.compile(r"^M: (\d{4}-\d\d-\d\d \d\d:\d\d:\d\d)\.\d+ DMR Slot (\d), received (network|RF) "
                     r"end of voice transmission from (\S+) to (.+?), ([\d.]+) seconds")
_lock = threading.Lock()
_checks = {}
_lentas = 0


# ---------------------------------------------------------------- base de eventos
def db():
    con = sqlite3.connect(SALUD_DB, timeout=10)
    con.execute("CREATE TABLE IF NOT EXISTS eventos (id INTEGER PRIMARY KEY AUTOINCREMENT, ts REAL NOT NULL, "
                "clave TEXT NOT NULL, nombre TEXT, nivel TEXT NOT NULL, texto TEXT)")
    con.execute("CREATE TABLE IF NOT EXISTS estado (clave TEXT PRIMARY KEY, nivel TEXT NOT NULL)")
    return con


def registrar(clave, nombre, nivel, texto):
    """Guarda el resultado de un chequeo y anota un evento solo si cambió de nivel."""
    with _lock:
        _checks[clave] = {"clave": clave, "nombre": nombre, "nivel": nivel, "texto": texto}
    try:
        con = db()
        try:
            r = con.execute("SELECT nivel FROM estado WHERE clave=?", (clave,)).fetchone()
            previo = r[0] if r else None
            if previo != nivel:
                if not (previo is None and nivel == "ok"):
                    con.execute("INSERT INTO eventos(ts,clave,nombre,nivel,texto) VALUES(?,?,?,?,?)",
                                (time.time(), clave, nombre, nivel, ("Recuperado: " + texto) if nivel == "ok" else texto))
                con.execute("INSERT OR REPLACE INTO estado(clave,nivel) VALUES(?,?)", (clave, nivel))
                con.commit()
        finally:
            con.close()
    except sqlite3.Error as e:
        print("salud: no se pudo guardar el evento (%s)" % e, flush=True)


def quitar(clave):
    with _lock:
        _checks.pop(clave, None)


def podar():
    con = db()
    try:
        con.execute("DELETE FROM eventos WHERE ts < ?", (time.time() - 30 * 86400,))
        con.execute("DELETE FROM eventos WHERE id NOT IN (SELECT id FROM eventos ORDER BY id DESC LIMIT 500)")
        con.commit()
    finally:
        con.close()


# ---------------------------------------------------------------- hotspot
def _hotspot():
    try:
        h = json.load(open(HS_FILE))["hotspots"][0]
        return h["ip"], int(h.get("http_port") or 80)
    except Exception:
        return None, 80


def _hotspot_ssh():
    """(ip, usuario, id) del hotspot si tiene SSH vinculado y este equipo tiene ssh; si no, (None, None, 1)."""
    try:
        h = json.load(open(HS_FILE))["hotspots"][0]
        if h.get("ssh") and h.get("ip") and shutil.which("ssh"):
            return h["ip"], str(h.get("user") or "pi-star"), int(h.get("id") or 1)
    except Exception:
        pass
    return None, None, 1


def _ssh(ip, user, cmd, timeout):
    return subprocess.run(["ssh"] + SSH_OPT + ["%s@%s" % (user, ip), cmd],
                          capture_output=True, text=True, timeout=timeout)


# ---------------------------------------------------------------- chequeos
def chequear_hotspot():
    global _lentas
    ip, puerto = _hotspot()
    if not ip:
        registrar("hs_red", "Hotspot en la red", "aviso", "sin hotspot configurado")
        return
    t0 = time.time()
    try:
        socket.create_connection((ip, puerto), timeout=3).close()
        registrar("hs_red", "Hotspot en la red", "ok", "responde (%d ms)" % ((time.time() - t0) * 1000))
    except Exception as e:
        registrar("hs_red", "Hotspot en la red", "error", "sin respuesta (%s)" % e.__class__.__name__)
        return
    t0 = time.time()
    try:
        url = "http://%s%s/api/?limit=1" % (ip, "" if puerto == 80 else ":%d" % puerto)
        with urllib.request.urlopen(url, timeout=20) as r:
            r.read(2048)
        d = time.time() - t0
        _lentas = _lentas + 1 if d >= 8 else 0      # aviso solo con 2 mediciones lentas seguidas
        if _lentas >= 2:
            registrar("hs_api", "API web del hotspot", "aviso", "lenta: %.1f s (%d mediciones seguidas)" % (d, _lentas))
        else:
            registrar("hs_api", "API web del hotspot", "ok", "%.1f s" % d)
    except Exception as e:
        registrar("hs_api", "API web del hotspot", "error", "no responde (%s)" % str(e)[:60])


def chequear_internet():
    try:
        socket.create_connection(("1.1.1.1", 443), timeout=4).close()
        registrar("internet", "Internet", "ok", "conectado")
    except Exception:
        registrar("internet", "Internet", "aviso", "sin salida a internet (QRZ, BrandMeister y sismos no funcionarán)")


def chequear_recursos():
    disp = psutil.virtual_memory().available // (1024 * 1024)
    registrar("ram", "RAM de este equipo", "ok" if disp >= 300 else ("aviso" if disp >= 150 else "error"),
              "%d MB disponibles" % disp)
    uso = psutil.disk_usage(os.path.abspath(os.sep)).percent
    registrar("disco", "Disco de este equipo", "ok" if uso < 90 else ("aviso" if uso < 95 else "error"),
              "%d%% usado" % uso)


def chequear_carga_hotspot():
    """Carga del hotspot por SSH. Solo si el hotspot tiene SSH vinculado; si no, no muestra nada."""
    ip, user, _ = _hotspot_ssh()
    if not ip:
        quitar("hs_carga")
        return
    try:
        p = _ssh(ip, user, "cut -d' ' -f2 /proc/loadavg; nproc", 20)
        partes = p.stdout.split()
        carga, nuc = float(partes[0]), int(partes[1])
    except Exception:
        quitar("hs_carga")
        return
    r = carga / max(nuc, 1)
    registrar("hs_carga", "Carga de la Pi (hotspot)", "error" if r >= 1.0 else ("aviso" if r >= 0.75 else "ok"),
              "carga 5 min: %.2f (%d núcleos)" % (carga, nuc))


def chequear_dmr_rec():
    """Grabador de QSO del hotspot (dmr-rec). Solo aparece si el hotspot lo tiene instalado."""
    ip, user, _ = _hotspot_ssh()
    if not ip:
        quitar("dmr_rec")
        return
    cmd = ("if systemctl cat dmr-rec >/dev/null 2>&1; then echo $(systemctl is-active dmr-rec); "
           "ls -1 /tmp/dmr_rec 2>/dev/null | wc -l; else echo ausente; fi")
    try:
        p = _ssh(ip, user, cmd, 30)
    except subprocess.TimeoutExpired:
        registrar("dmr_rec", "Grabador de QSO (hotspot)", "aviso", "el hotspot no respondió a tiempo por SSH")
        return
    lin = p.stdout.split()
    if p.returncode == 255 or not lin:
        registrar("dmr_rec", "Grabador de QSO (hotspot)", "aviso", "no se pudo consultar el hotspot por SSH")
    elif lin[0] == "ausente":
        quitar("dmr_rec")
    elif lin[0] == "active":
        registrar("dmr_rec", "Grabador de QSO (hotspot)", "ok",
                  "activo (%s grabaciones en el hotspot)" % (lin[1] if len(lin) > 1 else "?"))
    else:
        registrar("dmr_rec", "Grabador de QSO (hotspot)", "error", "caído (%s): no está grabando" % lin[0])


# ---------------------------------------------------------------- QSO perdidos
def _hist_db():
    m = sys.modules.get("lastheard")
    return getattr(m, "DB_PATH", None) or os.path.join(BASE, "lastheard_hist.db")


def _qso_faltantes():
    """([QSO del log del hotspot que faltan en el historial], total en el log). Ventana: últimas 48 h."""
    ip, user, hs = _hotspot_ssh()
    if not ip:
        raise RuntimeError("necesita el hotspot con SSH vinculado (y ssh instalado en este equipo)")
    cmd = ("cat /var/log/pi-star/MMDVM-$(date -u +%F).log /var/log/pi-star/MMDVM-$(date -u -d yesterday +%F).log "
           "2>/dev/null | grep 'end of voice transmission'")
    try:
        p = _ssh(ip, user, cmd, 45)
    except subprocess.TimeoutExpired:
        raise RuntimeError("el hotspot no respondió a tiempo por SSH")
    if p.returncode == 255:
        raise RuntimeError("no se pudo leer el log del hotspot por SSH")
    ahora = time.time()
    desde = time.strftime("%Y-%m-%d %H:%M:%S", time.gmtime(ahora - 172800))
    hasta = time.strftime("%Y-%m-%d %H:%M:%S", time.gmtime(ahora - 180))
    log = {}
    for linea in p.stdout.splitlines():
        m = RX_FULL.match(linea)
        if m and desde <= m.group(1) <= hasta:
            log.setdefault((m.group(1), m.group(4)), m.groups())
    try:
        con = sqlite3.connect(_hist_db(), timeout=10)
        try:
            hist = {(r[0], r[1]) for r in con.execute(
                "SELECT time_utc, callsign FROM tx WHERE hs=? AND time_utc>=?", (hs, desde))}
        finally:
            con.close()
    except sqlite3.Error:
        raise RuntimeError("no se pudo leer el historial de Last Heard")
    return [log[k] for k in sorted(log) if k not in hist], len(log)


def chequear_qso_perdidos():
    ip, _, _ = _hotspot_ssh()
    if not ip:
        quitar("qso_perdidos")
        return
    try:
        falt, total = _qso_faltantes()
    except RuntimeError as e:
        registrar("qso_perdidos", "QSO en el historial", "aviso", str(e))
        return
    if len(falt) >= 3:
        registrar("qso_perdidos", "QSO en el historial", "aviso",
                  "faltan %d de %d QSO del log del hotspot (últimas 48 h)" % (len(falt), total))
    else:
        registrar("qso_perdidos", "QSO en el historial", "ok", "completo (%d QSO en 48 h)" % total)


@app.route("/api/salud/qso-faltantes")
def salud_qso_faltantes():
    try:
        falt, total = _qso_faltantes()
        _, _, hs = _hotspot_ssh()
        con = sqlite3.connect(_hist_db(), timeout=10)
        try:
            ej = [dict(zip(("time_utc", "callsign", "target", "mode", "src", "duration"), r)) for r in con.execute(
                "SELECT time_utc,callsign,target,mode,src,duration FROM tx WHERE hs=? ORDER BY time_utc DESC LIMIT 3", (hs,))]
        finally:
            con.close()
    except (RuntimeError, sqlite3.Error) as e:
        return jsonify({"error": str(e)}), 502
    return jsonify({"faltan": len(falt), "total_log": total,
                    "a_insertar": [dict(zip(("time_utc", "slot", "via", "callsign", "target", "duracion"), g)) for g in falt[:3]],
                    "existentes": ej})


@app.route("/api/salud/qso-recuperar", methods=["POST"])
def salud_qso_recuperar():
    try:
        falt, total = _qso_faltantes()
    except RuntimeError as e:
        return jsonify({"error": str(e)}), 502
    if not falt:
        return jsonify({"ok": True, "insertados": 0})
    _, _, hs = _hotspot_ssh()
    os.makedirs(os.path.join(BASE, "BAK"), exist_ok=True)
    copia = os.path.join(BASE, "BAK", "lastheard_hist.db.bak-recup-" + time.strftime("%Y%m%d-%H%M%S"))
    try:
        con = sqlite3.connect(_hist_db(), timeout=10)
        try:
            dst = sqlite3.connect(copia)
            con.backup(dst)
            dst.close()
            antes = con.execute("SELECT COUNT(*) FROM tx").fetchone()[0]
            filas = []
            for t, slot, via, call, dest, dur in falt:
                r = con.execute("SELECT MAX(name), MAX(country) FROM tx WHERE callsign=?", (call,)).fetchone()
                filas.append((hs, t, call, dest.strip(), "DMR Slot " + slot, r[0] or "", r[1] or "",
                              "Net" if via == "network" else "RF", float(dur)))
            con.executemany("INSERT OR IGNORE INTO tx(hs,time_utc,callsign,target,mode,name,country,src,duration) "
                            "VALUES(?,?,?,?,?,?,?,?,?)", filas)
            con.commit()
            despues = con.execute("SELECT COUNT(*) FROM tx").fetchone()[0]
        finally:
            con.close()
    except sqlite3.Error as e:
        return jsonify({"error": "no se pudo escribir en el historial (%s)" % e}), 500
    try:
        chequear_qso_perdidos()
    except Exception as e:
        print("salud: chequear_qso_perdidos fallo: %s" % e, flush=True)
    return jsonify({"ok": True, "insertados": despues - antes, "copia": copia})


# ---------------------------------------------------------------- bucle y rutas
def _ejecutar(f):
    try:
        f()
    except Exception as e:
        print("salud: %s fallo: %s" % (f.__name__, e), flush=True)


def bucle():
    n = 0
    while True:
        for f in (chequear_hotspot, chequear_internet, chequear_recursos):
            _ejecutar(f)
        if n % 2 == 0:
            _ejecutar(chequear_carga_hotspot)
            _ejecutar(chequear_dmr_rec)
        if n % 10 == 0:
            _ejecutar(chequear_qso_perdidos)
        if n % 60 == 0:
            _ejecutar(podar)
        n += 1
        time.sleep(60)


@app.route("/status")
def status():
    with _lock:
        c = dict(_checks)
    est = lambda k: "ok" if c.get(k, {}).get("nivel") == "ok" else ("warn" if c.get(k, {}).get("nivel") == "aviso" else "bad")
    return jsonify({"dashboard": "ok", "hotspot": est("hs_red"), "internet": est("internet")})


@app.route("/api/salud")
def salud():
    with _lock:
        checks = list(_checks.values())
    orden = {"error": 0, "aviso": 1, "ok": 2}
    checks.sort(key=lambda c: (orden.get(c["nivel"], 3), c["nombre"]))
    try:
        con = db()
        try:
            ev = [{"ts": r[0], "nombre": r[1], "nivel": r[2], "texto": r[3]} for r in
                  con.execute("SELECT ts,nombre,nivel,texto FROM eventos ORDER BY id DESC LIMIT 40")]
        finally:
            con.close()
    except sqlite3.Error:
        ev = []
    return jsonify({"actualizado": time.time(), "listo": len(checks) > 0,
                    "resumen": {n: sum(1 for c in checks if c["nivel"] == n) for n in ("ok", "aviso", "error")},
                    "checks": checks, "eventos": ev})


@app.route("/api/salud/eventos/borrar", methods=["POST"])
def borrar():
    con = db()
    try:
        n = con.execute("DELETE FROM eventos").rowcount
        con.commit()
    finally:
        con.close()
    return jsonify({"ok": True, "borrados": n})
