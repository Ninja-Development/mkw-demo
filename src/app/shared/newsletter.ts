import { Component, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { EngagementGateway } from '../core/gateways';

@Component({
  selector: 'app-newsletter',
  imports: [ReactiveFormsModule],
  template: `
    @if (done()) {
      <p class="form-success" role="status">Subscribed. (Demo: nothing was sent.)</p>
    } @else {
      <form class="newsletter" (submit)="send($event)">
        <input type="email" placeholder="Email" aria-label="Email" [formControl]="email" />
        <button class="btn" type="submit">Subscribe for unique specials</button>
      </form>
      @if (invalid()) {
        <p class="form-error">Enter a valid email address.</p>
      }
    }
  `,
})
export class Newsletter {
  private readonly gateway = inject(EngagementGateway);
  protected readonly email = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.email],
  });
  protected readonly done = signal(false);
  protected readonly invalid = signal(false);

  protected async send(event: Event) {
    event.preventDefault();
    this.invalid.set(this.email.invalid);
    if (this.email.invalid) return;
    await this.gateway.subscribe(this.email.value);
    this.done.set(true);
  }
}
