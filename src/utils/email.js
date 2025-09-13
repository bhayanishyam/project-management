import Mailgen from "mailgen"
import nodemailer from "nodemailer"

const sendMail = async (options) => {

    const mailGenerator = new Mailgen({
        theme: "default",
        product: {
            name: "PMP",
            link: "https://www.pmp.com"
        }
    })

    const emailText = mailGenerator.generatePlaintext(options.mailgenContent)
    const emailHtml = mailGenerator.generate(options.mailgenContent)

    const transport = nodemailer.createTransport({
        host: process.env.MAILTRAP_HOST,
        port: process.env.MAILTRAP_PORT,
        auth: {
            user: process.env.MAILTRAP_USER,
            pass: process.env.MAILTRAP_PASS
        }
    })


    try {
        await transport.sendMail({
            from: "context@pmp.com",
            to: options.email,
            subject: options.subject,
            text: emailText,
            html: emailHtml,

        })
    } catch (error) {
        console.error("Email send Fail")
        console.error("Email Error : ", error)
    }



}


const emailVerification = (username, emailVerificationUrl) => {
    return {
        body: {
            name: username,
            intro: "Welcome to PMP!, we\'re really exited to have you on board",
            action: {
                instructions: "To verify you email, please click",
                button: {
                    color: "#46da33",
                    text: "Verify Email",
                    link: emailVerificationUrl
                }
            },
            outro: "Need help, or have questions? Just reply to this email, we\'d love to help."
        }
    }
}

const forgotPasswordEmail = (username, forgotPasswordUrl) => {
    return {
        body: {
            name: username,
            intro: "we got forget password request from you account!",
            action: {
                instructions: "To change you password, pleas click here.",
                button: {
                    color: "#46da33",
                    text: "Change Your Password",
                    link: forgotPasswordUrl
                }
            },
            outro: "Need help, or have questions? Just reply to this email, we\'d love to help."
        }
    }
}

export { emailVerification, forgotPasswordEmail, sendMail }