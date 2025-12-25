import { Resend } from 'resend'

// Initialize Resend
const resend = new Resend(process.env.RESEND_API_KEY)

export interface SendEmailOptions {
  to: string | string[]
  subject: string
  html: string
  from?: string
}

export class EmailService {
  private static readonly FROM_EMAIL =
    process.env.RESEND_FROM_EMAIL || 'Wealth Wave <onboarding@resend.dev>'

  /**
   * Send an email using Resend
   */
  static async sendEmail(options: SendEmailOptions) {
    try {
      const { data, error } = await resend.emails.send({
        from: options.from || this.FROM_EMAIL,
        to: options.to,
        subject: options.subject,
        html: options.html,
      })

      if (error) {
        console.error('Error sending email:', error)
        throw new Error(`Failed to send email: ${error.message}`)
      }

      return { success: true, data }
    } catch (error) {
      console.error('Email service error:', error)
      throw error
    }
  }

  /**
   * Send new income notification email
   */
  static async sendNewIncomeEmail(
    to: string,
    userName: string,
    amount: number,
    currency: string,
    category: string,
    cardInfo: string,
    date: string,
    currentBalance: number
  ) {
    const subject = `💰 New Income Received - ${this.formatCurrency(amount, currency)}`

    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 28px;">💰 New Income Received</h1>
          </div>

          <div style="background: #f8f9fa; padding: 30px; border-radius: 0 0 10px 10px;">
            <p style="font-size: 16px; margin-bottom: 20px;">Hi <strong>${userName}</strong>,</p>

            <p style="font-size: 16px; margin-bottom: 20px;">
              You've received a new income of <strong style="color: #10b981; font-size: 20px;">${this.formatCurrency(amount, currency)}</strong>
            </p>

            <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #10b981;">
              <table style="width: 100%; border-collapse: collapse;">
                <tr>
                  <td style="padding: 8px 0; color: #666;">Date:</td>
                  <td style="padding: 8px 0; font-weight: bold;">${date}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; color: #666;">Category:</td>
                  <td style="padding: 8px 0; font-weight: bold;">${category}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; color: #666;">Card:</td>
                  <td style="padding: 8px 0; font-weight: bold;">${cardInfo}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; color: #666;">Current Balance:</td>
                  <td style="padding: 8px 0; font-weight: bold; color: #10b981;">${this.formatCurrency(currentBalance, currency)}</td>
                </tr>
              </table>
            </div>

            <div style="text-align: center; margin-top: 30px;">
              <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard"
                 style="background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: bold;">
                View Dashboard
              </a>
            </div>

            <p style="font-size: 12px; color: #999; margin-top: 30px; text-align: center; border-top: 1px solid #ddd; padding-top: 20px;">
              This is an automated notification from Wealth Wave<br>
              If you have any questions, please contact our support team.
            </p>
          </div>
        </body>
      </html>
    `

    return await this.sendEmail({ to, subject, html })
  }

  /**
   * Send new expense notification email
   */
  static async sendNewExpenseEmail(
    to: string,
    userName: string,
    amount: number,
    currency: string,
    category: string,
    description: string,
    cardInfo: string,
    date: string,
    remainingBalance: number
  ) {
    const subject = `💳 Expense Recorded - ${this.formatCurrency(amount, currency)}`

    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 28px;">💳 Expense Recorded</h1>
          </div>

          <div style="background: #f8f9fa; padding: 30px; border-radius: 0 0 10px 10px;">
            <p style="font-size: 16px; margin-bottom: 20px;">Hi <strong>${userName}</strong>,</p>

            <p style="font-size: 16px; margin-bottom: 20px;">
              A new expense of <strong style="color: #ef4444; font-size: 20px;">${this.formatCurrency(amount, currency)}</strong> has been recorded.
            </p>

            <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #ef4444;">
              <table style="width: 100%; border-collapse: collapse;">
                <tr>
                  <td style="padding: 8px 0; color: #666;">Date:</td>
                  <td style="padding: 8px 0; font-weight: bold;">${date}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; color: #666;">Category:</td>
                  <td style="padding: 8px 0; font-weight: bold;">${category}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; color: #666;">Description:</td>
                  <td style="padding: 8px 0; font-weight: bold;">${description}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; color: #666;">Card:</td>
                  <td style="padding: 8px 0; font-weight: bold;">${cardInfo}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; color: #666;">Remaining Balance:</td>
                  <td style="padding: 8px 0; font-weight: bold;">${this.formatCurrency(remainingBalance, currency)}</td>
                </tr>
              </table>
            </div>

            <div style="text-align: center; margin-top: 30px;">
              <a href="${process.env.NEXT_PUBLIC_APP_URL}/transactions"
                 style="background: #f5576c; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: bold;">
                View Transaction
              </a>
            </div>

            <p style="font-size: 12px; color: #999; margin-top: 30px; text-align: center; border-top: 1px solid #ddd; padding-top: 20px;">
              This is an automated notification from Wealth Wave<br>
              If you have any questions, please contact our support team.
            </p>
          </div>
        </body>
      </html>
    `

    return await this.sendEmail({ to, subject, html })
  }

  /**
   * Send large expense alert email
   */
  static async sendLargeExpenseAlert(
    to: string,
    userName: string,
    amount: number,
    currency: string,
    category: string,
    cardInfo: string,
    date: string,
    threshold: number
  ) {
    const subject = `⚠️ Large Expense Alert - ${this.formatCurrency(amount, currency)}`

    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #ff6b6b 0%, #ff0000 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 28px;">⚠️ Large Expense Alert</h1>
          </div>

          <div style="background: #f8f9fa; padding: 30px; border-radius: 0 0 10px 10px;">
            <p style="font-size: 16px; margin-bottom: 20px;"><strong>ATTENTION ${userName}</strong>,</p>

            <div style="background: #fee2e2; border: 2px solid #ef4444; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <p style="font-size: 16px; margin: 0; color: #991b1b;">
                A large expense of <strong style="font-size: 24px;">${this.formatCurrency(amount, currency)}</strong> has been recorded on your card.
              </p>
            </div>

            <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <table style="width: 100%; border-collapse: collapse;">
                <tr>
                  <td style="padding: 8px 0; color: #666;">Date:</td>
                  <td style="padding: 8px 0; font-weight: bold;">${date}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; color: #666;">Category:</td>
                  <td style="padding: 8px 0; font-weight: bold;">${category}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; color: #666;">Card:</td>
                  <td style="padding: 8px 0; font-weight: bold;">${cardInfo}</td>
                </tr>
              </table>
            </div>

            <p style="background: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; border-radius: 4px; margin: 20px 0;">
              <strong>Note:</strong> This exceeds your configured threshold of ${this.formatCurrency(threshold, currency)}.
            </p>

            <p style="font-size: 14px; color: #666; margin: 20px 0;">
              If you didn't make this transaction, please contact support immediately.
            </p>

            <div style="text-align: center; margin-top: 30px;">
              <a href="${process.env.NEXT_PUBLIC_APP_URL}/transactions"
                 style="background: #ef4444; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: bold; margin-right: 10px;">
                Review Transaction
              </a>
              <a href="${process.env.NEXT_PUBLIC_APP_URL}/settings/notifications"
                 style="background: #6b7280; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: bold;">
                Adjust Threshold
              </a>
            </div>

            <p style="font-size: 12px; color: #999; margin-top: 30px; text-align: center; border-top: 1px solid #ddd; padding-top: 20px;">
              This is an automated security alert from Wealth Wave<br>
              For immediate assistance, contact: support@wealthwave.com
            </p>
          </div>
        </body>
      </html>
    `

    return await this.sendEmail({ to, subject, html })
  }

  /**
   * Send low balance alert email
   */
  static async sendLowBalanceAlert(
    to: string,
    userName: string,
    cardInfo: string,
    currentBalance: number,
    currency: string,
    threshold: number
  ) {
    const subject = `⚠️ Low Balance Alert - Card ${cardInfo}`

    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 28px;">⚠️ Low Balance Alert</h1>
          </div>

          <div style="background: #f8f9fa; padding: 30px; border-radius: 0 0 10px 10px;">
            <p style="font-size: 16px; margin-bottom: 20px;">Hi <strong>${userName}</strong>,</p>

            <p style="font-size: 16px; margin-bottom: 20px;">
              Your card ending in <strong>${cardInfo}</strong> has a low balance.
            </p>

            <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #f59e0b;">
              <table style="width: 100%; border-collapse: collapse;">
                <tr>
                  <td style="padding: 8px 0; color: #666;">Current Balance:</td>
                  <td style="padding: 8px 0; font-weight: bold; font-size: 20px; color: #f59e0b;">${this.formatCurrency(currentBalance, currency)}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; color: #666;">Threshold:</td>
                  <td style="padding: 8px 0; font-weight: bold;">${this.formatCurrency(threshold, currency)}</td>
                </tr>
              </table>
            </div>

            <p style="font-size: 14px; color: #666; margin: 20px 0;">
              Consider topping up your card to avoid declined transactions.
            </p>

            <div style="text-align: center; margin-top: 30px;">
              <a href="${process.env.NEXT_PUBLIC_APP_URL}/cards"
                 style="background: #f59e0b; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: bold;">
                View Cards
              </a>
            </div>

            <p style="font-size: 12px; color: #999; margin-top: 30px; text-align: center; border-top: 1px solid #ddd; padding-top: 20px;">
              This is an automated notification from Wealth Wave<br>
              You can adjust your balance thresholds in your notification settings.
            </p>
          </div>
        </body>
      </html>
    `

    return await this.sendEmail({ to, subject, html })
  }

  /**
   * Send new card added notification
   */
  static async sendNewCardAddedEmail(
    to: string,
    userName: string,
    cardBrand: string,
    last4: string,
    date: string
  ) {
    const subject = `✅ New Card Added to Your Account`

    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 28px;">✅ New Card Added</h1>
          </div>

          <div style="background: #f8f9fa; padding: 30px; border-radius: 0 0 10px 10px;">
            <p style="font-size: 16px; margin-bottom: 20px;">Hi <strong>${userName}</strong>,</p>

            <p style="font-size: 16px; margin-bottom: 20px;">
              A new card has been added to your Wealth Wave account.
            </p>

            <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #10b981;">
              <table style="width: 100%; border-collapse: collapse;">
                <tr>
                  <td style="padding: 8px 0; color: #666;">Card Type:</td>
                  <td style="padding: 8px 0; font-weight: bold; text-transform: capitalize;">${cardBrand}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; color: #666;">Last 4 Digits:</td>
                  <td style="padding: 8px 0; font-weight: bold;">${last4}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; color: #666;">Added On:</td>
                  <td style="padding: 8px 0; font-weight: bold;">${date}</td>
                </tr>
              </table>
            </div>

            <div style="background: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; border-radius: 4px; margin: 20px 0;">
              <p style="margin: 0; font-size: 14px;">
                <strong>Security Notice:</strong> If you didn't add this card, please secure your account immediately.
              </p>
            </div>

            <div style="text-align: center; margin-top: 30px;">
              <a href="${process.env.NEXT_PUBLIC_APP_URL}/cards"
                 style="background: #10b981; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: bold;">
                Manage Cards
              </a>
            </div>

            <p style="font-size: 12px; color: #999; margin-top: 30px; text-align: center; border-top: 1px solid #ddd; padding-top: 20px;">
              This is an automated security notification from Wealth Wave<br>
              This notification cannot be disabled for security reasons.
            </p>
          </div>
        </body>
      </html>
    `

    return await this.sendEmail({ to, subject, html })
  }

  /**
   * Send card removed notification
   */
  static async sendCardRemovedEmail(
    to: string,
    userName: string,
    cardBrand: string,
    last4: string,
    date: string
  ) {
    const subject = `🗑️ Card Removed from Your Account`

    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #6b7280 0%, #4b5563 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 28px;">🗑️ Card Removed</h1>
          </div>

          <div style="background: #f8f9fa; padding: 30px; border-radius: 0 0 10px 10px;">
            <p style="font-size: 16px; margin-bottom: 20px;">Hi <strong>${userName}</strong>,</p>

            <p style="font-size: 16px; margin-bottom: 20px;">
              A card has been removed from your Wealth Wave account.
            </p>

            <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #6b7280;">
              <table style="width: 100%; border-collapse: collapse;">
                <tr>
                  <td style="padding: 8px 0; color: #666;">Card Type:</td>
                  <td style="padding: 8px 0; font-weight: bold; text-transform: capitalize;">${cardBrand}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; color: #666;">Last 4 Digits:</td>
                  <td style="padding: 8px 0; font-weight: bold;">${last4}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; color: #666;">Removed On:</td>
                  <td style="padding: 8px 0; font-weight: bold;">${date}</td>
                </tr>
              </table>
            </div>

            <div style="background: #fee2e2; border-left: 4px solid #ef4444; padding: 15px; border-radius: 4px; margin: 20px 0;">
              <p style="margin: 0; font-size: 14px; color: #991b1b;">
                <strong>Security Alert:</strong> If you didn't remove this card, please contact support immediately.
              </p>
            </div>

            <div style="text-align: center; margin-top: 30px;">
              <a href="${process.env.NEXT_PUBLIC_APP_URL}/cards"
                 style="background: #6b7280; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: bold;">
                View Cards
              </a>
            </div>

            <p style="font-size: 12px; color: #999; margin-top: 30px; text-align: center; border-top: 1px solid #ddd; padding-top: 20px;">
              This is an automated security notification from Wealth Wave<br>
              For immediate assistance, contact: support@wealthwave.com
            </p>
          </div>
        </body>
      </html>
    `

    return await this.sendEmail({ to, subject, html })
  }

  /**
   * Helper: Format currency
   */
  private static formatCurrency(amount: number, currency: string): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(amount)
  }
}
