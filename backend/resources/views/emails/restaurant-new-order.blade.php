<!DOCTYPE html>
<html lang="sq">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Porosi e re #{{ $order->order_number }}</title>
</head>
<body style="margin:0;padding:0;background-color:#F5F5F5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#18181B;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F5F5F5;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background-color:#FFFFFF;border:1px solid #E5E7EB;border-radius:14px;overflow:hidden;">
          <tr>
            <td style="padding:24px 28px;border-bottom:1px solid #E5E7EB;background-color:#FFFFFF;">
              <span style="font-size:22px;font-weight:800;letter-spacing:-0.03em;color:#18181B;">Tastio</span>
              <span style="display:inline-block;margin-left:10px;padding:4px 10px;border-radius:999px;background-color:#EFF6FF;color:#0066FF;font-size:12px;font-weight:700;">Partner Restorant</span>
            </td>
          </tr>
          <tr>
            <td style="padding:28px;">
              <h1 style="margin:0 0 12px;font-size:22px;line-height:1.3;font-weight:700;color:#18181B;">Porosi e re e pranuar</h1>
              <p style="margin:0 0 20px;font-size:15px;line-height:1.6;color:#3F3F46;">
                Është regjistruar një porosi e re për degën <strong>{{ $branchName }}</strong>. Kontrolloni panelin e menaxhimit ose KDS për përgatitje.
              </p>

              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F5F5F5;border:1px solid #E5E7EB;border-radius:10px;padding:16px;margin-bottom:24px;">
                <tr>
                  <td style="padding:6px 12px;font-size:13px;color:#52525B;">Numri i porosisë</td>
                  <td align="right" style="padding:6px 12px;font-size:14px;font-weight:700;color:#18181B;">#{{ $order->order_number }}</td>
                </tr>
                <tr>
                  <td style="padding:6px 12px;font-size:13px;color:#52525B;">Lloji i porosisë</td>
                  <td align="right" style="padding:6px 12px;font-size:14px;font-weight:600;color:#18181B;">{{ $orderTypeLabel }}</td>
                </tr>
                <tr>
                  <td style="padding:6px 12px;font-size:13px;color:#52525B;">Artikuj</td>
                  <td align="right" style="padding:6px 12px;font-size:14px;font-weight:600;color:#18181B;">{{ $itemsCount }}</td>
                </tr>
                <tr>
                  <td style="padding:6px 12px;font-size:13px;color:#52525B;">Totali</td>
                  <td align="right" style="padding:6px 12px;font-size:15px;font-weight:700;color:#0066FF;">€{{ number_format((float) $order->total_price, 2) }}</td>
                </tr>
              </table>

              <a href="{{ $dashboardUrl }}" style="display:inline-block;background-color:#0066FF;color:#FFFFFF;text-decoration:none;font-size:14px;font-weight:700;padding:12px 22px;border-radius:10px;">Hap Panelin e Porosive</a>
            </td>
          </tr>
          <tr>
            <td style="padding:18px 28px;border-top:1px solid #E5E7EB;background-color:#FAFAFA;font-size:12px;line-height:1.5;color:#71717A;">
              Ky njoftim u dërgua automatikisht te llogaria e autorizuar e restorantit në <strong>Tastio</strong>.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
