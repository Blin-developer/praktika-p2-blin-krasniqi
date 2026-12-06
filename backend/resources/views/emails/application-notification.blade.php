<!DOCTYPE html>
<html lang="sq">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{{ $headline }}</title>
</head>
<body style="margin:0;padding:0;background-color:#F5F5F5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#18181B;">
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
                      {{ $badgeLabel }}
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <tr>
            <td style="padding:30px 28px 24px;">
              <h1 style="margin:0 0 12px;font-size:23px;line-height:1.25;font-weight:800;color:#18181B;">
                {{ $headline }}
              </h1>
              <p style="margin:0 0 22px;font-size:15px;line-height:1.6;color:#3F3F46;">
                {{ $bodyMessage }}
              </p>

              @if(!empty($details))
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F8FAFC;border:1px solid #E5E7EB;border-radius:12px;margin-bottom:22px;">
                  @foreach($details as $label => $value)
                    <tr>
                      <td style="padding:12px 18px;border-bottom:1px solid #E5E7EB;font-size:13px;color:#71717A;">{{ $label }}</td>
                      <td align="right" style="padding:12px 18px;border-bottom:1px solid #E5E7EB;font-size:14px;font-weight:700;color:#18181B;">{{ $value }}</td>
                    </tr>
                  @endforeach
                </table>
              @endif

              @if($ctaUrl && $ctaLabel)
                <table role="presentation" cellspacing="0" cellpadding="0">
                  <tr>
                    <td align="center" bgcolor="#0066FF" style="border-radius:10px;">
                      <a href="{{ $ctaUrl }}" style="display:inline-block;padding:13px 26px;font-size:14px;font-weight:700;color:#FFFFFF;text-decoration:none;border-radius:10px;">
                        {{ $ctaLabel }} &rarr;
                      </a>
                    </td>
                  </tr>
                </table>
              @endif
            </td>
          </tr>

          <tr>
            <td style="padding:18px 28px;border-top:1px solid #E5E7EB;background-color:#FAFAFA;font-size:12px;line-height:1.6;color:#71717A;">
              Ky është një njoftim automatik nga platforma <strong>TASTIO</strong>.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
