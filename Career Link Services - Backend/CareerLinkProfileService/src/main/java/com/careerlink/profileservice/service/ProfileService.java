package com.careerlink.profileservice.service;

import com.careerlink.profileservice.dto.ProfileRequest;
import com.careerlink.profileservice.model.Profile;
import com.careerlink.profileservice.repository.ProfileRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class ProfileService {

    private final ProfileRepository profileRepository;

    public ProfileService(ProfileRepository profileRepository) {
        this.profileRepository = profileRepository;
    }

    public Profile createProfile(ProfileRequest request) {
        Optional<Profile> existing = Optional.empty();
        if (request.getEmail() != null && !request.getEmail().isBlank()) {
            existing = profileRepository.findByEmail(request.getEmail());
        } else if (request.getUserId() != null) {
            existing = profileRepository.findByUserId(request.getUserId());
        }

        Profile profile = existing.orElseGet(Profile::new);

        if (request.getUserId() != null) profile.setUserId(request.getUserId());
        if (request.getEmail() != null) profile.setEmail(request.getEmail());
        if (request.getFullName() != null) profile.setFullName(request.getFullName());
        if (request.getName() != null) profile.setName(request.getName());
        if (request.getPhone() != null) profile.setPhone(request.getPhone());
        if (request.getLocation() != null) profile.setLocation(request.getLocation());
        if (request.getBio() != null) profile.setBio(request.getBio());
        if (request.getSkills() != null) profile.setSkills(request.getSkills());
        if (request.getExperience() != null) profile.setExperience(request.getExperience());
        if (request.getEducation() != null) profile.setEducation(request.getEducation());
        if (request.getCurrentTitle() != null) profile.setCurrentTitle(request.getCurrentTitle());
        if (request.getResumeUrl() != null) profile.setResumeUrl(request.getResumeUrl());

        return profileRepository.save(profile);
    }

    public List<Profile> getAllProfiles() {
        return profileRepository.findAll();
    }

    public Profile getProfileById(Long id) {
        return profileRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Profile not found with id: " + id));
    }

    public Profile getProfileByEmail(String email) {
        return profileRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Profile not found with email: " + email));
    }

    public Profile getProfileByUserId(Long userId) {
        return profileRepository.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException("Profile not found for userId: " + userId));
    }

    public Profile updateProfile(Long id, ProfileRequest request) {
        Profile profile = getProfileById(id);
        if (request.getFullName() != null) profile.setFullName(request.getFullName());
        if (request.getName() != null) profile.setName(request.getName());
        if (request.getPhone() != null) profile.setPhone(request.getPhone());
        if (request.getLocation() != null) profile.setLocation(request.getLocation());
        if (request.getBio() != null) profile.setBio(request.getBio());
        if (request.getSkills() != null) profile.setSkills(request.getSkills());
        if (request.getExperience() != null) profile.setExperience(request.getExperience());
        if (request.getEducation() != null) profile.setEducation(request.getEducation());
        if (request.getCurrentTitle() != null) profile.setCurrentTitle(request.getCurrentTitle());
        if (request.getResumeUrl() != null) profile.setResumeUrl(request.getResumeUrl());
        return profileRepository.save(profile);
    }

    public void deleteProfile(Long id) {
        profileRepository.deleteById(id);
    }
}
