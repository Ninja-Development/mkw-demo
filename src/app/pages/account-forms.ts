/** Account, contact, price list and demo booking. */
import { Component, OnInit, inject, input, resource, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatStepperModule } from '@angular/material/stepper';
import { MatTabsModule } from '@angular/material/tabs';
import { RouterLink } from '@angular/router';
import { AccountGateway, BookingGateway, EngagementGateway } from '../core/gateways';
import { COMPANY } from '../core/site-config';
import { rand } from '../shared/shared';

const FORM = [ReactiveFormsModule, MatFormFieldModule, MatInputModule];

export function emailsMatch(group: AbstractControl) {
  const { email, confirm } = group.value as { email: string; confirm: string };
  return email === confirm ? null : { mismatch: true };
}

@Component({
  imports: [...FORM, MatTabsModule, RouterLink],
  host: { class: 'page account' },
  template: `
    <h1 class="page-title">My account</h1>
    @if (user.value(); as u) {
      <p>
        Hello <strong>{{ u.name }}</strong> ({{ u.email }}).
        <button type="button" class="link" (click)="logout()">Log out</button>
      </p>
      <mat-tab-group [mat-stretch-tabs]="false">
        <mat-tab label="Dashboard">
          <p>From your account you can view recent orders and manage your addresses and details.</p>
        </mat-tab>
        <mat-tab label="Orders">
          <ul>
            @for (o of orders.value(); track o.number) {
              <li>
                <a [routerLink]="['/order-received', o.number]">{{ o.number }}</a>
                {{ rand(o.total) }}
              </li>
            } @empty {
              <li>No order has been made yet.</li>
            }
          </ul>
        </mat-tab>
        <mat-tab label="Downloads"><p>No downloads available yet.</p></mat-tab>
        <mat-tab label="Addresses"><p>Addresses are managed by the live shop.</p></mat-tab>
        <mat-tab label="Account details"
          ><p>{{ u.name }} · {{ u.email }}</p></mat-tab
        >
      </mat-tab-group>
    } @else if (!user.isLoading()) {
      <div class="split">
        <section class="panel">
          <h2>Login</h2>
          <form [formGroup]="login" (ngSubmit)="submitLogin()" class="stack">
            <mat-form-field
              ><mat-label>Username or email address</mat-label
              ><input matInput formControlName="username" required
            /></mat-form-field>
            <mat-form-field
              ><mat-label>Password</mat-label
              ><input matInput type="password" formControlName="password" required
            /></mat-form-field>
            <label class="check"
              ><input type="checkbox" formControlName="remember" /> Remember me</label
            >
            <p class="demo-note">
              Demo: any username and password will do. Do not enter a real password.
            </p>
            <button class="btn" type="submit">Log in</button>
            <button class="btn ghost" type="button" (click)="social()">Continue with Google</button>
            <a routerLink="/my-account/lost-password">Lost your password?</a>
          </form>
        </section>
        <section class="panel">
          <h2>Register</h2>
          @if (registered()) {
            <p class="form-success">
              A set-password link would be emailed to you. (Demo: nothing was sent.)
            </p>
          } @else {
            <form [formGroup]="register" (ngSubmit)="submitRegister()" class="stack">
              <mat-form-field
                ><mat-label>Email address</mat-label
                ><input matInput type="email" formControlName="email" required
              /></mat-form-field>
              <p>A link to set a new password will be sent to your email address.</p>
              <button class="btn" type="submit">Register</button>
            </form>
          }
        </section>
      </div>
    }
  `,
})
export class AccountPage {
  private readonly accounts = inject(AccountGateway);
  private readonly fb = inject(FormBuilder).nonNullable;
  protected readonly rand = rand;
  protected readonly user = resource({ loader: () => this.accounts.current() });
  protected readonly orders = resource({ loader: () => this.accounts.orders() });
  protected readonly registered = signal(false);
  protected readonly login = this.fb.group({
    username: ['', Validators.required],
    password: ['', Validators.required],
    remember: [false],
  });
  protected readonly register = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
  });

  private refresh() {
    this.user.reload();
    this.orders.reload();
  }

  protected async submitLogin() {
    if (this.login.invalid) return;
    const { username, password, remember } = this.login.getRawValue();
    await this.accounts.login(username, password, remember);
    this.login.reset();
    this.refresh();
  }

  protected async social() {
    await this.accounts.socialLogin();
    this.refresh();
  }

  protected async submitRegister() {
    if (this.register.invalid) return;
    await this.accounts.register(this.register.controls.email.value);
    this.registered.set(true);
  }

  protected async logout() {
    await this.accounts.logout();
    this.refresh();
  }
}

@Component({
  imports: [...FORM],
  host: { class: 'page narrow' },
  template: `
    <h1 class="page-title">Lost your password?</h1>
    @if (sent()) {
      <p class="form-success">A reset link would be emailed to you. (Demo: nothing was sent.)</p>
    } @else {
      <p>Enter your username or email address. You will receive a link to create a new password.</p>
      <form class="stack" (submit)="send($event, name.value)">
        <mat-form-field
          ><mat-label>Username or email</mat-label><input #name matInput required
        /></mat-form-field>
        <button class="btn" type="submit">Reset password</button>
      </form>
    }
  `,
})
export class LostPasswordPage {
  private readonly accounts = inject(AccountGateway);
  protected readonly sent = signal(false);

  protected async send(event: Event, name: string) {
    event.preventDefault();
    if (!name.trim()) return;
    await this.accounts.lostPassword(name);
    this.sent.set(true);
  }
}

/** Contact and price list share their personal fields; contact adds questions and a message. */
@Component({
  imports: [...FORM],
  host: { class: 'page narrow contact-page' },
  template: `
    <h1 class="page-title">{{ priceList() ? 'Price List' : 'Contact Us' }}</h1>
    <p>
      {{
        priceList()
          ? 'Complete the form to have our complete product catalogue emailed to you.'
          : 'Please complete the form to submit your query.'
      }}
    </p>
    @if (sent()) {
      <p class="form-success" role="status">Thank you. (Demo: nothing was sent.)</p>
    } @else {
      <form [formGroup]="form" (ngSubmit)="send()" class="form-grid">
        <mat-form-field
          ><mat-label>First name</mat-label><input matInput formControlName="firstName" required
        /></mat-form-field>
        <mat-form-field
          ><mat-label>Last name</mat-label><input matInput formControlName="lastName" required
        /></mat-form-field>
        <mat-form-field class="wide"
          ><mat-label>Phone (WhatsApp)</mat-label
          ><input matInput type="tel" formControlName="phone" required
        /></mat-form-field>
        <mat-form-field
          ><mat-label>Email</mat-label
          ><input matInput type="email" formControlName="email" required
        /></mat-form-field>
        <mat-form-field
          ><mat-label>Confirm email</mat-label
          ><input matInput type="email" formControlName="confirm" required
        /></mat-form-field>
        @if (!priceList()) {
          <fieldset class="wide">
            @for (q of questions; track q) {
              <label class="check"
                ><input #box type="checkbox" (change)="ask(q, box.checked)" /> {{ q }}</label
              >
            }
          </fieldset>
          <mat-form-field class="wide"
            ><mat-label>Message or question</mat-label
            ><textarea matInput rows="5" formControlName="message" required></textarea>
          </mat-form-field>
        }
        @if (failed()) {
          <p class="form-error wide" role="alert">
            {{
              form.hasError('mismatch')
                ? 'The email addresses do not match.'
                : 'Please complete all required fields.'
            }}
          </p>
        }
        <button class="btn" type="submit">
          {{ priceList() ? 'Download Pricelist' : 'Submit' }}
        </button>
      </form>
    }
    @if (!priceList()) {
      <p class="contact-details">
        Mobile: <a [href]="'tel:' + company.tel">{{ company.phone }}</a><br />
        Address: {{ company.address }} (visitors by appointment please)
      </p>
    }
  `,
})
export class ContactPage implements OnInit {
  /** Set from route data on the price list address. */
  readonly priceList = input<boolean>();
  private readonly engagement = inject(EngagementGateway);
  private readonly fb = inject(FormBuilder).nonNullable;
  protected readonly company = COMPANY;
  protected readonly questions = [
    'Where are you located?',
    'Can I do an EFT Payment?',
    'Do you have a physical store?',
  ];
  private readonly asked = new Set<string>();
  protected readonly sent = signal(false);
  protected readonly failed = signal(false);
  protected readonly form = this.fb.group(
    {
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      phone: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      confirm: ['', Validators.required],
      message: ['', Validators.required],
    },
    { validators: emailsMatch },
  );

  ngOnInit() {
    if (this.priceList()) this.form.controls.message.disable();
  }

  protected ask(question: string, on: boolean) {
    if (on) this.asked.add(question);
    else this.asked.delete(question);
  }

  protected async send() {
    this.form.markAllAsTouched();
    this.failed.set(this.form.invalid);
    if (this.form.invalid) return;
    const { confirm: _, message, ...person } = this.form.getRawValue();
    if (this.priceList()) await this.engagement.priceList(person);
    else await this.engagement.contact({ ...person, message, questions: [...this.asked] });
    this.sent.set(true);
  }
}

@Component({
  imports: [...FORM, MatSelectModule, MatStepperModule],
  host: { class: 'page narrow booking' },
  template: `
    <h1 class="page-title">Book your spot for an online demonstration</h1>
    @if (booked()) {
      <p class="form-success" role="status">
        Please check your email for the appointment details. (Demo: no booking was made.)
      </p>
    } @else {
      <mat-stepper orientation="vertical" [linear]="true">
        <mat-step label="Service Selection" [completed]="!!service()">
          <mat-form-field class="full">
            <mat-label>Service</mat-label>
            <mat-select (selectionChange)="pickService($event.value)">
              @for (s of services.value(); track s.id) {
                <mat-option [value]="s.id">{{ s.name }} ({{ s.minutes }} min, free)</mat-option>
              }
            </mat-select>
          </mat-form-field>
          <button class="btn" type="button" matStepperNext [disabled]="!service()">Continue</button>
        </mat-step>
        <mat-step label="Date & Time" [completed]="!!time()">
          <label class="field"
            ><span>Date</span> <input #day type="date" [min]="today" (change)="pickDate(day.value)"
          /></label>
          <div class="slots">
            @for (slot of slots.value(); track slot) {
              <button type="button" [class.active]="slot === time()" (click)="time.set(slot)">
                {{ slot }}
              </button>
            } @empty {
              @if (date()) {
                <p>No times available on that day.</p>
              }
            }
          </div>
          <button class="btn" type="button" matStepperNext [disabled]="!time()">Continue</button>
          <button class="link" type="button" matStepperPrevious>Back</button>
        </mat-step>
        <mat-step label="Your Information">
          <form [formGroup]="form" (ngSubmit)="book()" class="stack">
            <mat-form-field
              ><mat-label>Name</mat-label><input matInput formControlName="name" required
            /></mat-form-field>
            <mat-form-field
              ><mat-label>Email</mat-label
              ><input matInput type="email" formControlName="email" required
            /></mat-form-field>
            <mat-form-field
              ><mat-label>Phone</mat-label
              ><input matInput type="tel" formControlName="phone" required
            /></mat-form-field>
            <button class="btn" type="submit">Book appointment</button>
            <button class="link" type="button" matStepperPrevious>Back</button>
          </form>
        </mat-step>
      </mat-stepper>
    }
  `,
})
export class BookingPage {
  private readonly gateway = inject(BookingGateway);
  private readonly fb = inject(FormBuilder).nonNullable;
  protected readonly today = new Date().toISOString().slice(0, 10);
  protected readonly service = signal(0);
  protected readonly date = signal('');
  protected readonly time = signal('');
  protected readonly booked = signal(false);
  protected readonly services = resource({ loader: () => this.gateway.services() });
  protected readonly slots = resource({
    params: () => (this.date() ? { id: this.service(), date: this.date() } : undefined),
    loader: ({ params }) => this.gateway.slots(params.id, params.date),
  });
  protected readonly form = this.fb.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', Validators.required],
  });

  protected pickService(id: number) {
    this.service.set(id);
    this.time.set('');
  }

  protected pickDate(date: string) {
    this.date.set(date >= this.today ? date : '');
    this.time.set('');
  }

  protected async book() {
    this.form.markAllAsTouched();
    if (this.form.invalid || !this.service() || !this.time()) return;
    await this.gateway.book({
      serviceId: this.service(),
      date: this.date(),
      time: this.time(),
      ...this.form.getRawValue(),
    });
    this.booked.set(true);
  }
}
