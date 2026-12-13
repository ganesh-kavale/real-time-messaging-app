package com.sysioinfo.chitchat.service;


import com.sysioinfo.chitchat.entities.Group;
import com.sysioinfo.chitchat.repositories.GroupRepository;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Component;

@Component
public class GroupAuthenticationProvider
        implements AuthenticationProvider {

    private final GroupRepository groupRepository;

    public GroupAuthenticationProvider(
            GroupRepository groupRepository) {

        this.groupRepository = groupRepository;
    }

    @Override
    public Authentication authenticate(
            Authentication authentication) {

        String userName = authentication.getName();

        String groupId =
                (String) authentication.getCredentials();

        if (userName == null || userName.isBlank()
                || groupId == null || groupId.isBlank()) {

            throw new BadCredentialsException(
                    "Username and GroupId are required from provider");
        }

        // Validate group from MongoDB
        Group group = groupRepository.findByGroupId(groupId);

        if (group == null) {
            throw new BadCredentialsException(
                    "Invalid Group ID from provider");
        }

        // Group exists: authentication successful
        return new GroupAuthenticationToken(
                userName,
                groupId,
                true
        );
    }

    @Override
    public boolean supports(Class<?> authentication) {

        return GroupAuthenticationToken.class
                .isAssignableFrom(authentication);
    }
}