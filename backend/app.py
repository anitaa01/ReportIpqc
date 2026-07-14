from flask import Flask
from flask_cors import CORS

from config import Config
from extensions import db

app = Flask(__name__)
app.config.from_object(Config)

db.init_app(app)
CORS(app)

import models  # noqa: E402,F401  (registra los modelos en SQLAlchemy)

from routes import (  # noqa: E402
    admin,
    auth,
    comentarios,
    exportar,
    lineas,
    modelos,
    puntos_inspeccion,
    puntos_cm,
    reglas_na,
    reportes_cm,
    reportes_lpr,
    reportes_recientes,
    sync,
)

app.register_blueprint(auth.bp)
app.register_blueprint(lineas.bp)
app.register_blueprint(modelos.bp)
app.register_blueprint(puntos_inspeccion.bp)
app.register_blueprint(puntos_cm.bp)
app.register_blueprint(reglas_na.bp)
app.register_blueprint(reportes_lpr.bp)
app.register_blueprint(reportes_cm.bp)
app.register_blueprint(reportes_recientes.bp)
app.register_blueprint(comentarios.bp)
app.register_blueprint(exportar.bp)
app.register_blueprint(sync.bp)
app.register_blueprint(admin.bp)


@app.route("/")
def index():
    return "Conectado"


if __name__ == "__main__":
    app.run(debug=True)
