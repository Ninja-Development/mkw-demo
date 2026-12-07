import { Injectable, inject, signal } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CartGateway } from './gateways';
import { AddToCart, Cart } from './models';

/** Holds the cart returned by the gateway and reports failures to the shopper. */
@Injectable({ providedIn: 'root' })
export class CartStore {
  private readonly gateway = inject(CartGateway);
  private readonly snack = inject(MatSnackBar);

  readonly cart = signal<Cart | null>(null);
  readonly busy = signal(false);
  readonly miniOpen = signal(false);
  private queue: Promise<unknown> = Promise.resolve();

  constructor() {
    void this.run(() => this.gateway.load());
  }

  async add(item: AddToCart, name: string): Promise<boolean> {
    const ok = await this.run(() => this.gateway.add(item));
    if (ok) {
      this.snack
        .open(`“${name}” has been added to your basket.`, 'View basket', { duration: 4000 })
        .onAction()
        .subscribe(() => this.miniOpen.set(true));
    }
    return ok;
  }

  setQuantity = (key: string, quantity: number) =>
    this.run(() => this.gateway.setQuantity(key, quantity));
  remove = (key: string) => this.run(() => this.gateway.remove(key));
  applyCoupon = (code: string) => this.run(() => this.gateway.applyCoupon(code));
  removeCoupon = () => this.run(() => this.gateway.removeCoupon());
  selectShipping = (id: string) => this.run(() => this.gateway.selectShipping(id));
  setProvince = (province: string) => this.run(() => this.gateway.setProvince(province));
  reload = () => this.run(() => this.gateway.load());

  /** Changes run one at a time so a slow server cannot apply them out of order. */
  private run(action: () => Promise<Cart>): Promise<boolean> {
    const result = this.queue.then(async () => {
      this.busy.set(true);
      try {
        this.cart.set(await action());
        return true;
      } catch (error) {
        this.snack.open((error as Error).message, 'OK', { duration: 6000 });
        return false;
      } finally {
        this.busy.set(false);
      }
    });
    this.queue = result;
    return result;
  }
}
