@php
  $statusBadge = match ($statusKey) {
      'confirmed' => ['label' => 'Porosia u pranua', 'bg' => '#EFF6FF', 'color' => '#0066FF', 'border' => '#BFDBFE'],
      'in_preparation' => ['label' => 'Në përgatitje', 'bg' => '#FFFBEB', 'color' => '#B45309', 'border' => '#FDE68A'],
      'picked_up' => ['label' => 'Me korrierin', 'bg' => '#EEF2FF', 'color' => '#4338CA', 'border' => '#C7D2FE'],
      'delivered', 'completed' => ['label' => 'E dorëzuar', 'bg' => '#ECFDF5', 'color' => '#047857', 'border' => '#A7F3D0'],
      'cancelled' => ['label' => 'E anuluar', 'bg' => '#FEF2F2', 'color' => '#B91C1C', 'border' => '#FECACA'],
      default => ['label' => 'Përditësim', 'bg' => '#F4F4F5', 'color' => '#18181B', 'border' => '#E4E4E7'],
  };
  $order->loadMissing(['branch.restaurant', 'items']);
  $restaurantName = $order->branch?->restaurant?->name ?? $order->branch?->name ?? 'Tastio Partner';
  $branchName = $order->branch?->name ?? $restaurantName;
  $orderTypeLabel = match ($order->order_type) {
      'delivery' => 'Dërgesë në adresë',
      'pickup' => 'Marrje vetë në lokal',
      default => 'Porosi Tastio',
  };
@endphp
<!DOCTYPE html>
<html lang="sq">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{{ $headline }}</title>
</head>
<body style="margin:0;padding:0;background-color:#F5F5F5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#18181B;-webkit-font-smoothing:antialiased;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F5F5F5;padding:32px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:580px;background-color:#FFFFFF;border:1px solid #E5E7EB;border-radius:16px;overflow:hidden;">
          <!-- Header -->
          <tr>
            <td style="padding:22px 28px;background-color:#18181B;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td align="left" valign="middle">
                    <span style="display:inline-block;width:10px;height:10px;border-radius:50%;background-color:#0066FF;margin-right:8px;vertical-align:middle;"></span>
                    <span style="font-size:21px;font-weight:800;letter-spacing:-0.03em;color:#FFFFFF;vertical-align:middle;">TASTIO</span>
                  </td>
                  <td align="right" valign="middle">
                    <span style="display:inline-block;padding:5px 12px;border-radius:999px;background-color:{{ $statusBadge['bg'] }};color:{{ $statusBadge['color'] }};border:1px solid {{ $statusBadge['border'] }};font-size:12px;font-weight:700;">
                      {{ $statusBadge['label'] }}
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:30px 28px 24px;">
              <p style="margin:0 0 6px;font-size:12px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:#0066FF;">
                Porosia #{{ $order->order_number }}
              </p>
              <h1 style="margin:0 0 12px;font-size:24px;line-height:1.25;font-weight:800;color:#18181B;">
                {{ $headline }}
              </h1>
              <p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#3F3F46;">
                {{ $statusMessage }}
              </p>

              <!-- Order Summary Box -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F8FAFC;border:1px solid #E5E7EB;border-radius:12px;margin-bottom:22px;">
                <tr>
                  <td style="padding:14px 18px;border-bottom:1px solid #E5E7EB;">
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                      <tr>
                        <td style="font-size:13px;color:#71717A;">Restoranti</td>
                        <td align="right" style="font-size:14px;font-weight:700;color:#18181B;">{{ $branchName }}</td>
                      </tr>
                    </table>
                  </td>
                </tr>
                <tr>
                  <td style="padding:14px 18px;border-bottom:1px solid #E5E7EB;">
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                      <tr>
                        <td style="font-size:13px;color:#71717A;">Mënyra e pranimit</td>
                        <td align="right" style="font-size:14px;font-weight:600;color:#18181B;">{{ $orderTypeLabel }}</td>
                      </tr>
                    </table>
                  </td>
                </tr>

                @if($order->items && $order->items->count() > 0)
                  <tr>
                    <td style="padding:14px 18px;border-bottom:1px solid #E5E7EB;">
                      <div style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.04em;color:#71717A;margin-bottom:8px;">Artikujt e porosisë</div>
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

                @if((float) $order->delivery_fee > 0)
                  <tr>
                    <td style="padding:12px 18px;border-bottom:1px solid #E5E7EB;">
                      <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                        <tr>
                          <td style="font-size:13px;color:#71717A;">Tarifa e dërgesës</td>
                          <td align="right" style="font-size:14px;font-weight:600;color:#18181B;">€{{ number_format((float) $order->delivery_fee, 2) }}</td>
                        </tr>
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

              <!-- CTA Button -->
              <table role="presentation" cellspacing="0" cellpadding="0">
                <tr>
                  <td align="center" bgcolor="#0066FF" style="border-radius:10px;">
                    <a href="{{ $trackingUrl }}" style="display:inline-block;padding:13px 26px;font-size:14px;font-weight:700;color:#FFFFFF;text-decoration:none;border-radius:10px;">
                      Ndiq Porosinë Live &rarr;
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding:18px 28px;border-top:1px solid #E5E7EB;background-color:#FAFAFA;font-size:12px;line-height:1.6;color:#71717A;">
              Faleminderit që zgjodhët <strong>TASTIO</strong>. Ky është një njoftim automatik mbi statusin e porosisë suaj.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
