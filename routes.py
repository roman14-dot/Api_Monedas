from flask import Blueprint, jsonify, request
from services import (
    obtener_monedas,
    guardar_monedas,
    actualizar_moneda,
    eliminar_moneda,
    convertir_moneda
)

monedas_bp = Blueprint("monedas", __name__)


@monedas_bp.route("/monedas", methods=["GET"])
def listar_monedas():
    monedas = obtener_monedas()
    return jsonify(monedas)


@monedas_bp.route("/monedas", methods=["POST"])
def agregar_moneda():

    nueva_moneda = request.json

    monedas = obtener_monedas()

    nueva_moneda["id"] = len(monedas) + 1

    monedas.append(nueva_moneda)

    guardar_monedas(monedas)

    return jsonify({
        "mensaje": "Moneda agregada correctamente",
        "moneda": nueva_moneda
    }), 201


@monedas_bp.route("/monedas/<int:id>", methods=["PUT"])
def modificar_moneda(id):

    datos = request.json

    moneda_actualizada = actualizar_moneda(id, datos)

    if moneda_actualizada:

        return jsonify({
            "mensaje": "Moneda actualizada correctamente",
            "moneda": moneda_actualizada
        })

    return jsonify({
        "mensaje": "Moneda no encontrada"
    }), 404


@monedas_bp.route("/monedas/<int:id>", methods=["DELETE"])
def borrar_moneda(id):

    moneda_eliminada = eliminar_moneda(id)

    if moneda_eliminada:

        return jsonify({
            "mensaje": "Moneda eliminada correctamente",
            "moneda": moneda_eliminada
        })

    return jsonify({
        "mensaje": "Moneda no encontrada"
    }), 404


@monedas_bp.route("/convertir", methods=["POST"])
def conversion():

    datos = request.get_json()

    # Validar que exista JSON
    if not datos:
        return jsonify({
            "mensaje": "Debe enviar datos en formato JSON"
        }), 400


    # Validar campos obligatorios
    campos = ["origen", "destino", "cantidad"]

    for campo in campos:
        if campo not in datos:
            return jsonify({
                "mensaje": f"Falta el campo: {campo}"
            }), 400


    # Obtener datos del JSON
    origen = datos["origen"]
    destino = datos["destino"]
    cantidad = datos["cantidad"]


    # Validar que cantidad sea número
    if not isinstance(cantidad, (int, float)):
        return jsonify({
            "mensaje": "La cantidad debe ser un número"
        }), 400


    # Validar que cantidad sea positiva
    if cantidad <= 0:
        return jsonify({
            "mensaje": "La cantidad debe ser mayor que cero"
        }), 400


    # Realizar conversión
    resultado = convertir_moneda(
        origen,
        destino,
        cantidad
    )


    # Validar monedas inexistentes
    if resultado is None:
        return jsonify({
            "mensaje": "Una de las monedas no existe"
        }), 404


    return jsonify({
        "moneda_origen": origen,
        "moneda_destino": destino,
        "cantidad_original": cantidad,
        "resultado": resultado
    }), 200