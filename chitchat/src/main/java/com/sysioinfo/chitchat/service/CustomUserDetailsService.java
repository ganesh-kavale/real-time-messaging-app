package com.sysioinfo.chitchat.service;

import com.sysioinfo.chitchat.entities.Group;
import com.sysioinfo.chitchat.entities.TeamMember;
import com.sysioinfo.chitchat.repositories.GroupRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Optional;

@Service
public class CustomUserDetailsService
        implements UserDetailsService {

    @Autowired
    private GroupRepository groupRepository;


    public CustomUserDetailsService(
            GroupRepository groupRepository) {
        this.groupRepository = groupRepository;
    }

    @Override
    public UserDetails loadUserByUsername(String email)
            throws UsernameNotFoundException {

        Group group = groupRepository.findByGroupId("Mars");


        Optional<TeamMember> teamMember =  group.getTeamMembers().stream()
                .filter(member -> member.getUserName()
                        .equals(email))
                .findFirst();
        System.out.println("ccccccccccccccccccccc--->"+teamMember);

        return new User(
                "Ganesh",
                "Mars",
                new ArrayList<>());
    }
}
