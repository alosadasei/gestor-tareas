#!/bin/sh
# Mide cuánto tarda /tablero en llegar entero y dice en qué región se ejecutó la función.
# Se mide el tiempo total y no el del primer byte: la página tiene loading.tsx, así que Next
# envía el esqueleto antes de consultar la BD y el primer byte no depende de las consultas.
# Las primeras peticiones se descartan para no medir un arranque en frío.
#   sh scripts/medir-tablero.sh                                   # producción, 30 peticiones
#   sh scripts/medir-tablero.sh https://gestor-tareas-blush.vercel.app 50

set -eu

URL="${1:-https://gestor-tareas-blush.vercel.app}"
PETICIONES="${2:-30}"
CALENTAMIENTO=3
PAGINA="$URL/tablero"

for _ in $(seq "$CALENTAMIENTO"); do curl -fsS -o /dev/null "$PAGINA"; done

# x-vercel-id: "cdg1::iad1::<id>" → entró por París (cdg1) y la función corrió en Washington (iad1).
REGIONES=$(curl -fsS -D - -o /dev/null "$PAGINA" | tr -d '\r' | awk -F': ' 'tolower($1) == "x-vercel-id" { sub(/::[^:]*$/, "", $2); print $2 }')

for _ in $(seq "$PETICIONES"); do
  curl -fsS -o /dev/null -w '%{time_total}\n' "$PAGINA"
done | sort -n | awk -v pagina="$PAGINA" -v regiones="${REGIONES:-?}" '
  { t[NR] = $1 * 1000 }
  END {
    p90 = int(NR * 0.9 + 0.999)
    printf "%s · %d peticiones · regiones %s\n", pagina, NR, regiones
    printf "mediana %.0f ms · p90 %.0f ms · mín %.0f ms · máx %.0f ms\n", t[int((NR + 1) / 2)], t[p90], t[1], t[NR]
  }'
