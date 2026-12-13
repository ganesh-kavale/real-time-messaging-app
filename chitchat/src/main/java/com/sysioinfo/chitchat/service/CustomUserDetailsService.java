package com.sysioinfo.chitchat.service;

import com.sysioinfo.chitchat.config.JwtUtil;
import com.sysioinfo.chitchat.entities.Group;
import com.sysioinfo.chitchat.repositories.GroupRepository;
import io.jsonwebtoken.lang.Collections;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class CustomUserDetailsService implements UserDetailsService {

    private final GroupRepository groupRepository;
    private final JwtUtil jwtUtil;

    public CustomUserDetailsService(
            GroupRepository groupRepository,
            JwtUtil jwtUtil) {
        this.groupRepository = groupRepository;
        this.jwtUtil = jwtUtil;
    }

    @Override
    public UserDetails loadUserByUsername(String token)
            throws UsernameNotFoundException {

        String username = jwtUtil.extractUsername(token);
        String groupId = jwtUtil.extractGroupId(token);

        Group group = Optional.ofNullable(
                        groupRepository.findByGroupId(groupId))
                .orElseThrow(() ->
                        new UsernameNotFoundException(
                                "Group not found: " + groupId));

        boolean memberExists = group.getTeamMembers()
                .stream()
                .anyMatch(member ->
                        username.equals(member.getUserName()));

        if (!memberExists) {
            throw new UsernameNotFoundException(
                    "User " + username +
                            " is not a member of group " + groupId);
        }

        return User.builder()
                .username(username)
                .password("")
                .authorities(Collections.emptyList())
                .build();
    }
}