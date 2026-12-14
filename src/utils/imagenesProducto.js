import abastible5 from "../assets/img/abastible5.png";
import abastible11 from "../assets/img/abastible11.png";
import abastible15 from "../assets/img/abastible15.png";
import abastible45 from "../assets/img/abastible45.png";

const IMAGENES_POR_CAPACIDAD = {
  5: abastible5,
  11: abastible11,
  15: abastible15,
  45: abastible45,
};

export function obtenerImagenFallback(capacidad) {
  return IMAGENES_POR_CAPACIDAD[Number(capacidad)] || abastible15;
}

export function resolverImagenProducto(producto) {
  const img = producto?.imagen?.trim();
  if (img && (img.startsWith("http://") || img.startsWith("https://") || img.startsWith("data:"))) {
    return img;
  }
  return obtenerImagenFallback(producto?.capacidad);
}
