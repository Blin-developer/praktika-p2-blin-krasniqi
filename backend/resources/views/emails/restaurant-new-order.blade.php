@php
  $order->loadMissing(['items']);
@endphp
<!DOCTYPE html>
<html lang="sq">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Porosi e re #{{ $order->order_number }}</title>
</head>
<body style="margin:0;padding:0;background-color:#F5F5F5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#18181B;-webkit-font-smoothing:antialiased;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F5F5F5;padding:32px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:580px;background-color:#FFFFFF;border:1px solid #E5E7EB;border-radius:16px;overflow:hidden;">
          <tr>
            <td style="padding:22px 28px;background-color:#18181B;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td align="left" valign="middle">
                    <span style="display:inline-block;width:10px;height:10px;border-radius:50%;background-color:#0066FF;margin-right:8px;vertical-align:middle;"></span>
                    <span style="font-size:21px;font-weight:800;letter-spacing:-0.03em;color:#FFFFFF;vertical-align:middle;">TASTIO</span>
                  </td>
                  <td align="right" valign="middle">
                    <span style="display:inline-block;padding:5px 12px;border-radius:999px;background-color:#EFF6FF;color:#0066FF;font-size:12px;font-weight:700;">
                      Partner Restorant
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <tr>
            <td style="padding:30px 28px 24px;">
              <p style="margin:0 0 6px;font-size:12px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:#0066FF;">
                Porosi e re #{{ $order->order_number }}
              </p>
              <h1 style="margin:0 0 12px;font-size:24px;line-height:1.25;font-weight:800;color:#18181B;">
                Keni një porosi të re
              </h1>
              <p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#3F3F46;">
                Është regjistruar një porosi e re për degën <strong>{{ $branchName }}</strong>. Hapni panelin ose KDS-në për ta pranuar dhe përgatitur.
              </p>

              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F8FAFC;border:1px solid #E5E7EB;border-radius:12px;margin-bottom:22px;">
                <tr>
                  <td style="padding:14px 18px;border-bottom:1px solid #E5E7EB;">
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                      <tr>
                        <td style="font-size:13px;color:#71717A;">Lloji i porosisë</td>
                        <td align="right" style="font-size:14px;font-weight:700;color:#18181B;">{{ $orderTypeLabel }}</td>
                      </tr>
                    </table>
                  </td>
                </tr>
                <tr>
                  <td style="padding:14px 18px;border-bottom:1px solid #E5E7EB;">
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                      <tr>
                        <td style="font-size:13px;color:#71717A;">Numri i artikujve</td>
                        <td align="right" style="font-size:14px;font-weight:600;color:#18181B;">{{ $itemsCount }}</td>
                      </tr>
                    </table>
                  </td>
                </tr>
                @if($order->items && $order->items->count() > 0)
                  <tr>
                    <td style="padding:14px 18px;border-bottom:1px solid #E5E7EB;">
                      <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                        @foreach($order->items as $item)
                          <tr>
                            <td style="padding:4px 0;font-size:14px;color:#18181B;">
                              <strong style="color:#0066FF;">{{ $item->quantity }}×</strong> {{ $item->product_name_snapshot ?? $item->product?->name ?? 'Produkt' }}
                            </td>
                            <td align="right" style="padding:4px 0;font-size:14px;font-weight:600;color:#18181B;">
                              €{{ number_format((float) $item->total_price, 2) }}
                            </td>
                          </tr>
                        @endforeach
                      </table>
                    </td>
                  </tr>
                @endif
                <tr>
                  <td style="padding:16px 18px;background-color:#FFFFFF;border-bottom-left-radius:12px;border-bottom-right-radius:12px;">
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                      <tr>
                        <td style="font-size:14px;font-weight:700;color:#18181B;">Totali</td>
                        <td align="right" style="font-size:18px;font-weight:800;color:#0066FF;">€{{ number_format((float) $order->total_price, 2) }}</td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>

              <table role="presentation" cellspacing="0" cellpadding="0">
                <tr>
                  <td align="center" bgcolor="#0066FF" style="border-radius:10px;">
                    <a href="{{ $dashboardUrl }}" style="display:inline-block;padding:13px 26px;font-size:14px;font-weight:700;color:#FFFFFF;text-decoration:none;border-radius:10px;">
                      Hap Panelin e Porosive &rarr;
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <tr>
            <td style="padding:18px 28px;border-top:1px solid #E5E7EB;background-color:#FAFAFA;font-size:12px;line-height:1.6;color:#71717A;">
              Ky njoftim u dërgua automatikisht te llogaria e autorizuar e restorantit në <strong>TASTIO</strong>.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
