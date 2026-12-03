import Link from "next/link";

export default function NoEncontrada() {
  return (
    <div className="pagina">
      <div className="tarjeta vacio grande">
        <b>Esta página no existe</b>
        <p>Puede que la dirección haya cambiado. Las fichas siguen en su lugar.</p>
        <Link href="/" className="btn btn-pri">
          Volver al inicio
        </Link>
      </div>
    </div>
  );
}
