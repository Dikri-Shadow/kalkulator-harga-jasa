<p align="center"><img src="assets/logo.svg" width="96" alt="Kalkulator Harga Jasa logo"></p>

# Kalkulator Harga Jasa

A freelance service price calculator that produces a transparent quote summary ready to send over WhatsApp.

[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
[![No build step](https://img.shields.io/badge/build-none-green)](#installation)

Enter estimated hours, your rate, operating costs, margin, discount, platform or tax deductions, total rounding, and down payment, then copy the quote summary as text ready for WhatsApp. Built for freelancers who price quotes by hand and want the breakdown to be transparent, for themselves and for the client.

> Indonesian context: the interface is in Indonesian, amounts are in rupiah, and number input accepts Indonesian formatting such as `50.000`, `Rp1.500.000`, and `1,5`.

## Features

- Live calculation: results update as every field changes.
- Margin on top of the subtotal, and a discount on the pre-discount total.
- Gross-up for platform or tax deductions: the billed price is raised so the amount you actually receive stays equal to your final total.
- Optional rounding of the billed total up to a multiple of Rp1.000 to Rp50.000, so quote numbers look clean. Rounding is always up, and the difference is shown separately.
- Down payment and remaining balance split.
- Indonesian number input: thousand separators with dots, decimals with a comma. Text that is not a number is rejected with a message naming the field.
- One-click copy of the quote summary for WhatsApp.
- No build step, no dependencies, and no data sent anywhere. All calculation happens in your browser.

## Installation

Nothing to install. Open `index.html` directly in a browser:

```bash
# option 1: open the file
xdg-open index.html        # Linux
open index.html            # macOS

# option 2: a simple static server
python3 -m http.server 8000
# then open http://localhost:8000
```

## Usage

| Field | Meaning |
|---|---|
| Nama proyek | Quote title, may be left empty |
| Estimasi jam | Estimated working hours |
| Tarif per jam (Rp) | Your price for one working hour |
| Biaya operasional (Rp) | Costs beyond labor: domain, hosting, transport, and similar |
| Margin (%) | Profit on top of the subtotal |
| Diskon (%) | Discount on the pre-discount total, 0 to 100 |
| Potongan platform/pajak (%) | Optional, 0 to below 100. The billed price is grossed up so the net received stays equal to the final total |
| Uang muka (%) | Percentage paid upfront, 0 to 100 |
| Bulatkan total ditagih ke atas | Optional: round the billed total up to a multiple of Rp1.000 to Rp50.000 |

The **Salin ringkasan untuk WhatsApp** button copies a quote text like this:

```text
Penawaran harga: Landing page UMKM

Estimasi kerja: 10 jam x Rp50.000 = Rp500.000
Biaya operasional: Rp100.000
Subtotal: Rp600.000
Margin 20%: Rp120.000
Total: Rp720.000
Uang muka 50%: Rp360.000
Pelunasan: Rp360.000
```

## How it works

The formulas are written out in the open so they can be checked:

```text
labor cost          = estimated hours x hourly rate
subtotal            = labor cost + operating costs
margin              = subtotal x margin% / 100
pre-discount total  = subtotal + margin
discount            = pre-discount total x discount% / 100
final total         = pre-discount total - discount   (net received)
billed total        = final total / (1 - deduction% / 100), then
                      rounded up to the chosen multiple if set
                      (the rounding difference is shown separately)
net received        = billed total x (1 - deduction% / 100)
deduction           = billed total - net received
down payment        = billed total x down payment% / 100
remaining balance   = billed total - down payment
```

All money values are rounded to the nearest rupiah. Negative input, a discount above 100%, a down payment above 100%, or a deduction of 100% or more is rejected with an error message, never silently turned into zero. Gross-up example: you want to receive Rp900.000 net and the platform deducts 10%, so the billed amount is Rp1.000.000 and the deduction is Rp100.000. Rounding example: a billed total of Rp594.000 with a Rp5.000 multiple becomes Rp595.000, and the Rp1.000 rounding difference is shown in the breakdown and the summary.

| File | Contents |
|---|---|
| `index.html` | Page and form |
| `styles.css` | Mobile-first styling |
| `calc.js` | Pure calculation logic, no DOM, testable |
| `app.js` | Connects the form to `calc.js`, plus the copy button |
| `test/calc.test.js` | Logic tests using Node's built-in test runner |

Tests (Node.js, no `npm install`, no dependencies):

```bash
node --test
```

The tests cover the basic calculation, margin, discount, and down payment, gross-up of platform or tax deductions, zero cases, 100% discount, 100% down payment, rounding, rejection of negative input, 100% deduction, rounding multiples (including after gross-up, and rejection of negative or decimal multiples), non-numeric input, rupiah formatting, Indonesian number parsing (`50.000`, `Rp1.500.000`, `1,5`, rejection of non-numeric text), and the quote summary contents.

## Limitations

- A simple calculation aid, **not tax, accounting, or financial advice**. Platform or tax deductions are modeled as a fixed percentage of the billed price (gross-up); actual tax rates, tiered deductions, and transfer fees are your responsibility to verify.
- Estimated hours and rates come entirely from you. The calculator does not know market prices and does not promise a "correct" price.
- No data is sent anywhere. All calculation happens in your browser.

## License

MIT. See [LICENSE](LICENSE).
