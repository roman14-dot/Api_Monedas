import json


def obtener_monedas():
    with open("monedas.json", "r", encoding="utf-8") as archivo:
        monedas = json.load(archivo)

    return monedas


def guardar_monedas(monedas):
    with open("monedas.json", "w", encoding="utf-8") as archivo:
        json.dump(monedas, archivo, indent=4, ensure_ascii=False)  


def actualizar_moneda(id, datos_actualizados):

    monedas = obtener_monedas()

    for moneda in monedas:
        if moneda["id"] == id:

            moneda["codigo"] = datos_actualizados["codigo"]
            moneda["nombre"] = datos_actualizados["nombre"]
            moneda["valor_usd"] = datos_actualizados["valor_usd"]

            guardar_monedas(monedas)

            return moneda

    return None

def eliminar_moneda(id):

    monedas = obtener_monedas()

    for moneda in monedas:
        if moneda["id"] == id:

            monedas.remove(moneda)

            guardar_monedas(monedas)

            return moneda

    return None


def convertir_moneda(origen, destino, cantidad):

    monedas = obtener_monedas()

    moneda_origen = None
    moneda_destino = None

    for moneda in monedas:

        if moneda["codigo"] == origen:
            moneda_origen = moneda

        if moneda["codigo"] == destino:
            moneda_destino = moneda


    if moneda_origen is None:
        return {
            "error": f"La moneda de origen {origen} no existe"
        }


    if moneda_destino is None:
        return {
            "error": f"La moneda de destino {destino} no existe"
        }


    cantidad_usd = cantidad * moneda_origen["valor_usd"]

    resultado = cantidad_usd / moneda_destino["valor_usd"]


    return {
        "resultado": round(resultado, 2),
        "moneda_origen": origen,
        "moneda_destino": destino
    }