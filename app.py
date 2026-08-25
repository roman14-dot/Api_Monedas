from flask import Flask, render_template
from routes import monedas_bp

app = Flask(__name__)

# Registrar las rutas
app.register_blueprint(monedas_bp)

@app.route("/")
def inicio():
    return render_template("index.html")

if __name__ == "__main__":
    app.run(debug=True)