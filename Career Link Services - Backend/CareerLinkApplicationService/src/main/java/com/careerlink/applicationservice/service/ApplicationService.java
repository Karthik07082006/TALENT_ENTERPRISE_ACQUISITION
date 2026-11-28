package com.careerlink.applicationservice.service;

import com.careerlink.applicationservice.dto.ApplicationRequest;
import com.careerlink.applicationservice.model.JobApplication;
import com.careerlink.applicationservice.repository.JobApplicationRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class ApplicationService {

    private final JobApplicationRepository applicationRepository;
    private final EmailNotificationService emailNotificationService;

    public ApplicationService(JobApplicationRepository applicationRepository,
                              EmailNotificationService emailNotificationService) {
        this.applicationRepository = applicationRepository;
        this.emailNotificationService = emailNotificationService;
    }

    public JobApplication apply(ApplicationRequest request) {
        JobApplication application = new JobApplication();
        application.setJobId(request.getJobId());
        application.setUserId(request.getUserId());
        application.setApplicantEmail(request.getApplicantEmail());
        application.setApplicantName(request.getApplicantName());
        application.setApplicantPhone(request.getApplicantPhone());
        application.setResumeUrl(request.getResumeUrl());
        application.setCoverLetter(request.getCoverLetter());
        application.setStatus(request.getStatus() != null && !request.getStatus().isBlank() ? request.getStatus() : "APPLIED");
        application.setAppliedAt(LocalDateTime.now());
        
        JobApplication saved = applicationRepository.save(application);

        // Send email confirmation to job seeker's registered email
        emailNotificationService.sendApplicationConfirmation(
                saved.getApplicantEmail(),
                saved.getApplicantName(),
                saved.getJobId()
        );

        return saved;
    }

    public List<JobApplication> getAllApplications() {
        return applicationRepository.findAll();
    }

    public JobApplication getApplicationById(Long id) {
        return applicationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Application not found with id: " + id));
    }

    public List<JobApplication> getApplicationsByEmail(String email) {
        return applicationRepository.findByApplicantEmail(email);
    }

    public List<JobApplication> getApplicationsByJobId(Long jobId) {
        return applicationRepository.findByJobId(jobId);
    }

    public List<JobApplication> getApplicationsByUserId(Long userId) {
        return applicationRepository.findByUserId(userId);
    }

    public JobApplication updateStatus(Long id, String status) {
        JobApplication application = getApplicationById(id);
        application.setStatus(status);
        JobApplication updated = applicationRepository.save(application);

        // Notify job seeker of accept, reject, or status change
        emailNotificationService.sendStatusUpdateNotification(
                updated.getApplicantEmail(),
                updated.getApplicantName(),
                updated.getJobId(),
                status
        );

        return updated;
    }

    public void deleteApplication(Long id) {
        applicationRepository.deleteById(id);
    }
}

