import {NextResponse} from "next/server";

type NewsletterBody = {
  email?: string;
  website?: string;
  locale?: "es" | "en";
  consent?: boolean;
};

const EMAIL_REGEX =
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  try {
    const body =
      (await request.json()) as NewsletterBody;

    const email =
      typeof body.email === "string"
        ? body.email.trim().toLowerCase()
        : "";

    const website =
      typeof body.website === "string"
        ? body.website.trim()
        : "";

    const locale =
      body.locale === "en" ? "en" : "es";

    const consent =
      body.consent === true;

    /*
     * =============================
     * HONEYPOT
     * =============================
     */
    if (website) {
      return NextResponse.json({
        success: true
      });
    }

    /*
     * =============================
     * VALIDACIÓN
     * =============================
     */

    if (!email) {
      return NextResponse.json(
        {
          success: false,
          code: "EMAIL_REQUIRED"
        },
        {
          status: 400
        }
      );
    }

    if (
      email.length > 254 ||
      !EMAIL_REGEX.test(email)
    ) {
      return NextResponse.json(
        {
          success: false,
          code: "EMAIL_INVALID"
        },
        {
          status: 400
        }
      );
    }

    if (!consent) {
      return NextResponse.json(
        {
          success: false,
          code: "CONSENT_REQUIRED"
        },
        {
          status: 400
        }
      );
    }

    /*
     * =============================
     * VARIABLES DE ENTORNO
     * =============================
     */

    const portalId =
      process.env.HUBSPOT_NEWSLETTER_PORTAL_ID;

    const formId =
      process.env.HUBSPOT_NEWSLETTER_FORM_ID;

    const subscriptionTypeId =
      process.env.HUBSPOT_NEWSLETTER_SUBSCRIPTION_TYPE_ID;

    if (
      !portalId ||
      !formId ||
      !subscriptionTypeId
    ) {
      console.error(
        "Missing HubSpot newsletter environment variables"
      );

      return NextResponse.json(
        {
          success: false,
          code: "SERVER_CONFIG"
        },
        {
          status: 500
        }
      );
    }

    /*
     * Validamos también que el ID realmente
     * sea numérico antes de mandarlo a HubSpot.
     */
    const parsedSubscriptionTypeId =
      Number(subscriptionTypeId);

    if (
      Number.isNaN(parsedSubscriptionTypeId)
    ) {
      console.error(
        "Invalid HUBSPOT_NEWSLETTER_SUBSCRIPTION_TYPE_ID"
      );

      return NextResponse.json(
        {
          success: false,
          code: "SERVER_CONFIG"
        },
        {
          status: 500
        }
      );
    }

    /*
     * =============================
     * CONTEXTO
     * =============================
     */

    const forwardedFor =
      request.headers.get("x-forwarded-for");

    const ipAddress =
      forwardedFor
        ?.split(",")[0]
        ?.trim();

    const pageUri =
      request.headers.get("referer") ??
      undefined;

    /*
     * =============================
     * TEXTOS DE CONSENTIMIENTO
     * =============================
     *
     * Conviene que coincidan conceptualmente
     * con los que mostramos en el front.
     */

    const communicationText =
      locale === "es"
        ? "Acepto recibir contenidos y comunicaciones de Marker Branding."
        : "I agree to receive content and communications from Marker Branding.";

    const processingText =
      locale === "es"
        ? "Acepto que Marker Branding almacene y procese mis datos personales para gestionar mi suscripción."
        : "I agree to allow Marker Branding to store and process my personal data to manage my subscription.";

    /*
     * =============================
     * HUBSPOT
     * =============================
     */

    const hubspotResponse = await fetch(
      `https://api.hsforms.com/submissions/v3/integration/submit/${portalId}/${formId}`,
      {
        method: "POST",

        headers: {
          "Content-Type": "application/json"
        },

        body: JSON.stringify({
          submittedAt: Date.now(),

          fields: [
            {
              name: "email",
              value: email
            }
          ],

          context: {
            ...(ipAddress
              ? {
                  ipAddress
                }
              : {}),

            ...(pageUri
              ? {
                  pageUri
                }
              : {}),

            pageName:
              locale === "es"
                ? "Newsletter Marker"
                : "Marker Newsletter"
          },

          /*
           * =============================
           * CONSENTIMIENTO HUBSPOT
           * =============================
           */
          legalConsentOptions: {
            consent: {
              consentToProcess: true,

              text: processingText,

              communications: [
                {
                  value: true,

                  subscriptionTypeId:
                    parsedSubscriptionTypeId,

                  text:
                    communicationText
                }
              ]
            }
          }
        }),

        cache: "no-store"
      }
    );

    /*
     * =============================
     * ERROR HUBSPOT
     * =============================
     */

    if (!hubspotResponse.ok) {
      const hubspotError =
        await hubspotResponse.text();

      console.error(
        "HubSpot newsletter error:",
        hubspotResponse.status,
        hubspotError
      );

      return NextResponse.json(
        {
          success: false,
          code: "HUBSPOT_ERROR"
        },
        {
          status: 502
        }
      );
    }

    /*
     * =============================
     * SUCCESS
     * =============================
     */

    return NextResponse.json({
      success: true
    });
  } catch (error) {
    console.error(
      "Newsletter API error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        code: "UNKNOWN_ERROR"
      },
      {
        status: 500
      }
    );
  }
}