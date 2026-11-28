package com.careerlink.applicationservice.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import java.util.concurrent.CompletableFuture;

@Service
public class EmailNotificationService {

    private static final Logger log = LoggerFactory.getLogger(EmailNotificationService.class);

    @Autowired(required = false)
    private JavaMailSender mailSender;

    public void sendApplicationConfirmation(String toEmail, String applicantName, Long jobId) {
        CompletableFuture.runAsync(() -> {
            String subject = "Application Received - CareerLink Networks Requisition #" + jobId;
            String body = "Dear " + (applicantName != null && !applicantName.isBlank() ? applicantName : "Candidate") + ",\n\n"
                    + "Thank you for applying through the CareerLink Talent Acquisition Engine.\n\n"
                    + "Your application for Job Requisition #" + jobId + " has been successfully submitted and forwarded to the hiring team.\n"
                    + "Current Status: APPLIED (Pending Review)\n\n"
                    + "You can track real-time updates and review feedback anytime by logging into your Candidate Dashboard at:\n"
                    + "http://localhost:3000/candidate/dashboard\n\n"
                    + "Best regards,\n"
                    + "CareerLink Networks Talent Acquisition Team";

            dispatchEmail(toEmail, subject, body);
        });
    }

    public void sendStatusUpdateNotification(String toEmail, String applicantName, Long jobId, String newStatus) {
        CompletableFuture.runAsync(() -> {
            String statusUpper = newStatus != null ? newStatus.toUpperCase() : "UPDATED";
            String subject = "Application Status Update - Requisition #" + jobId + " [" + statusUpper + "]";
            StringBuilder body = new StringBuilder();
            body.append("Dear ").append(applicantName != null && !applicantName.isBlank() ? applicantName : "Candidate").append(",\n\n");

            if ("ACCEPTED".equalsIgnoreCase(statusUpper)) {
                body.append("Congratulations! We are pleased to inform you that your application for Requisition #")
                    .append(jobId)
                    .append(" has been ACCEPTED by the recruiter.\n\n")
                    .append("The hiring team will reach out to you directly via this email address regarding next steps and interview scheduling.\n\n");
            } else if ("REJECTED".equalsIgnoreCase(statusUpper)) {
                body.append("Thank you for your interest in Requisition #")
                    .append(jobId)
                    .append(" and for taking the time to share your qualifications with CareerLink.\n\n")
                    .append("After careful evaluation, the hiring team has decided not to advance your application for this specific role at this time.\n")
                    .append("We encourage you to explore other open opportunities in our Job Catalog.\n\n");
            } else if ("REVIEWING".equalsIgnoreCase(statusUpper)) {
                body.append("Your application for Requisition #")
                    .append(jobId)
                    .append(" is currently UNDER REVIEW by the hiring team.\n\n");
            } else {
                body.append("The status of your application for Requisition #")
                    .append(jobId)
                    .append(" has been updated to: ")
                    .append(statusUpper)
                    .append(".\n\n");
            }

            body.append("Review your complete application details on your CareerLink Candidate Portal:\n")
                .append("http://localhost:3000/candidate/dashboard\n\n")
                .append("Best regards,\n")
                .append("CareerLink Networks Recruitment Engine");

            dispatchEmail(toEmail, subject, body.toString());
        });
    }

    private void dispatchEmail(String toEmail, String subject, String body) {
        if (toEmail == null || toEmail.isBlank()) {
            log.warn("Cannot send email: recipient address is empty.");
            return;
        }

        log.info("================================================================================");
        log.info("[CAREERLINK EMAIL DISPATCH] TO: {}", toEmail);
        log.info("SUBJECT: {}", subject);
        log.info("BODY:\n{}", body);
        log.info("================================================================================");

        if (mailSender != null) {
            try {
                SimpleMailMessage message = new SimpleMailMessage();
                message.setTo(toEmail);
                message.setSubject(subject);
                message.setText(body);
                mailSender.send(message);
                log.info("Email message sent successfully via SMTP to {}", toEmail);
            } catch (Exception ex) {
                log.warn("SMTP host not connected or offline (simulated fallback to console log): {}", ex.getMessage());
            }
        } else {
            log.info("No SMTP configuration detected - notification logged to console.");
        }
    }
}
