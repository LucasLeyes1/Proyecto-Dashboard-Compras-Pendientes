type Listener = () => void;

export class CambioObserver {
  private suscriptores: Listener[] = [];

  suscribir(listener: Listener): void {
    this.suscriptores.push(listener);
  }

  desuscribir(listener: Listener): void {
    this.suscriptores = this.suscriptores.filter((s) => s !== listener);
  }

  notificar(): void {
    this.suscriptores.forEach((listener) => listener());
  }
}