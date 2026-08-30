import {
  NextResponse
} from "next/server";

import {Resend} from "resend";

const resend =
  new Resend(
    process.env.RESEND_API_KEY
  );

type ContactBody = {
  name?: unknown;
  lastName?: unknown;
  phone?: unknown;
  email?: unknown;
  city?: unknown;
  company?: unknown;
  service?: unknown;
  budget?: unknown;
  comments?: unknown;
  website?: unknown;
  privacy?: unknown;
  locale?: unknown;
};

function cleanString(
  value: unknown
) {
  return typeof value === "string"
    ? value.trim()
    : "";
}

function escapeHtml(
  value: string
) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

const emailRegex =
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(
  request: Request
) {
  try {
    const body =
      (await request.json()) as ContactBody;

    const name =
      cleanString(body.name);

    const lastName =
      cleanString(body.lastName);

    const phone =
      cleanString(body.phone);

    const email =
      cleanString(body.email)
        .toLowerCase();

    const city =
      cleanString(body.city);

    const company =
      cleanString(body.company);

    const service =
      cleanString(body.service);

    const budget =
      cleanString(body.budget);

    const comments =
      cleanString(body.comments);

    const website =
      cleanString(body.website);

    const privacy =
      body.privacy === true;

    /*
     * HONEYPOT
     */
    if (website) {
      return NextResponse.json({
        success: true
      });
    }

    /*
     * VALIDACIÓN
     */
    if (
      !name ||
      !lastName ||
      !phone ||
      !email ||
      !service ||
      !budget ||
      !comments
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Campos requeridos incompletos."
        },
        {
          status: 400
        }
      );
    }

    if (
      !emailRegex.test(email)
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Correo electrónico inválido."
        },
        {
          status: 400
        }
      );
    }

    if (!privacy) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Debes aceptar la política de privacidad."
        },
        {
          status: 400
        }
      );
    }

    /*
     * ENV
     */
    const from =
      process.env
        .RESEND_FROM_EMAIL;

    const to =
      process.env
        .CONTACT_RECEIVER_EMAIL;

    if (!from || !to) {
      console.error(
        "Missing email environment variables"
      );

      return NextResponse.json(
        {
          success: false,
          message:
            "Server configuration error."
        },
        {
          status: 500
        }
      );
    }

    /*
     * EMAIL
     */
    const {error} =
      await resend.emails.send({
        from,
        to,

        /*
         * Si respondes desde tu
         * cliente de correo, responderá
         * directamente al prospecto.
         */
        replyTo: email,

        subject:
          `Nuevo prospecto web — ${name} ${lastName}`,

        html: `
          <div style="
            font-family: Arial, sans-serif;
            color: #222;
            max-width: 680px;
            margin: 0 auto;
          ">

            <h2>
              Nuevo prospecto desde marker.com.mx
            </h2>

            <hr
              style="
                border: 0;
                border-top: 1px solid #ddd;
                margin: 24px 0;
              "
            />

            <p>
              <strong>Nombre:</strong><br>
              ${escapeHtml(name)} ${escapeHtml(lastName)}
            </p>

            <p>
              <strong>Teléfono:</strong><br>
              ${escapeHtml(phone)}
            </p>

            <p>
              <strong>Correo:</strong><br>
              ${escapeHtml(email)}
            </p>

            <p>
              <strong>Ciudad:</strong><br>
              ${escapeHtml(city || "No especificada")}
            </p>

            <p>
              <strong>Empresa:</strong><br>
              ${escapeHtml(company || "No especificada")}
            </p>

            <p>
              <strong>Servicio de interés:</strong><br>
              ${escapeHtml(service)}
            </p>

            <p>
              <strong>Presupuesto:</strong><br>
              ${escapeHtml(budget)}
            </p>

            <p>
              <strong>Comentarios:</strong>
            </p>

            <div style="
              background: #f5f5f5;
              padding: 18px;
              border-radius: 8px;
              line-height: 1.6;
            ">
              ${escapeHtml(comments)
                .replaceAll(
                  "\n",
                  "<br>"
                )}
            </div>

            <p style="
              margin-top: 30px;
              font-size: 12px;
              color: #777;
            ">
              El usuario aceptó la Política de Privacidad
              al enviar este formulario.
            </p>

          </div>
        `
      });

    if (error) {
      console.error(
        "Resend error:",
        error
      );

      return NextResponse.json(
        {
          success: false,
          message:
            "No fue posible enviar el formulario."
        },
        {
          status: 502
        }
      );
    }

    return NextResponse.json({
      success: true
    });

  } catch (error) {
    console.error(
      "Contact form error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "No fue posible enviar el formulario."
      },
      {
        status: 500
      }
    );
  }
}