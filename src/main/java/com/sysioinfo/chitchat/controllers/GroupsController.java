package com.sysioinfo.chitchat.controllers;


import com.sysioinfo.chitchat.config.JwtUtil;
import com.sysioinfo.chitchat.entities.Group;
import com.sysioinfo.chitchat.entities.Message;
import com.sysioinfo.chitchat.entities.TeamMember;
import com.sysioinfo.chitchat.repositories.GroupRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/groups")
@CrossOrigin("http://localhost:5174,\n" +
        "http://localhost:8017")
public class GroupsController {
    @GetMapping("/treppers")
    public ResponseEntity<String> treppers() {
        return ResponseEntity.ok("OK BOSS");
    }
    private GroupRepository groupRepository;

    @Autowired
    private AuthenticationManager authenticationManager;


    public GroupsController(GroupRepository groupRepository) {
        this.groupRepository = groupRepository;
    }

    //create room
    @PostMapping
    public ResponseEntity<?> createRoom(@RequestBody TeamMember teamMember) {

        System.out.println("teamMemberteamMember" + teamMember);
        if (groupRepository.findByGroupId(teamMember.getGroupId()) != null) {
            //group is already there
            return ResponseEntity.badRequest().body("Group already exists!");
        }

        //create new group
        Group group = new Group();
        group.setGroupId(teamMember.getGroupId());
        group.getTeamMembers().add(newTeamMember(teamMember));
        Group savedDetails = groupRepository.save(group);
        return ResponseEntity.status(HttpStatus.CREATED).body(savedDetails);
    }

    //get room: join // for checking groups availability
    @PostMapping("/join-team")
    public ResponseEntity<?> joinRoom(
            @RequestBody TeamMember teamMember
    ) {

        Group group = groupRepository.findByGroupId(teamMember.getGroupId());
        if (group == null) {
            return ResponseEntity.badRequest()
                    .body("Group not found!!");
        }

        group.getTeamMembers().add(newTeamMember(teamMember));
        groupRepository.save(group);


        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken("testprofai@yopmail.com", "Ganesh@1234"));

        return ResponseEntity.ok(group);

//Kept code for noneMatch method of stream understanding thst returns boolean
//        if (group.getTeamMembers().stream()
//                .noneMatch(member -> member.getUserName()
//                        .equals(teamMember.getUserName()))) {
//
//            group.getTeamMembers().add(newTeamMember(teamMember));
//            groupRepository.save(group);
//        }
//        return ResponseEntity.ok(group);
    }

    //get messages of room

    @GetMapping("/{groupId}/messages")
    public ResponseEntity<List<Message>> getMessages(
            @PathVariable String groupId,
            @RequestParam(value = "page", defaultValue = "0", required = false) int page,
            @RequestParam(value = "size", defaultValue = "20", required = false) int size
    ) {
        Group group = groupRepository.findByGroupId(groupId);
        if (group == null) {
            return ResponseEntity.badRequest().build();
        }
        //get messages :
        //pagination
        List<Message> messages = group.getMessages();
        int start = Math.max(0, messages.size() - (page + 1) * size);
        int end = Math.min(messages.size(), start + size);
        List<Message> paginatedMessages = messages.subList(start, end);
        return ResponseEntity.ok(paginatedMessages);

    }

    public TeamMember newTeamMember(TeamMember team) {

        TeamMember newTeamMember = new TeamMember();
        newTeamMember.setUserName(team.getUserName());
        return newTeamMember;
    }

    @GetMapping("/{groupId}/team-members")
    public ResponseEntity<List<TeamMember>> getTeamWiseMembers(
            @PathVariable String groupId
    ) {
        Group group = groupRepository.findByGroupId(groupId);
        List<TeamMember> teamMembers = group.getTeamMembers();

        return ResponseEntity.ok(teamMembers);
    }


}
