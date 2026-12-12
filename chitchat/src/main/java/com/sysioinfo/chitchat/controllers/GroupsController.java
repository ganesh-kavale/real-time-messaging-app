package com.sysioinfo.chitchat.controllers;


import com.sysioinfo.chitchat.config.JwtUtil;
import com.sysioinfo.chitchat.entities.Group;
import com.sysioinfo.chitchat.entities.Message;
import com.sysioinfo.chitchat.entities.TeamMember;
import com.sysioinfo.chitchat.repositories.GroupRepository;
import com.sysioinfo.chitchat.service.GroupAuthenticationToken;
import io.jsonwebtoken.Jwt;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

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

    @Autowired
    private JwtUtil jwtService;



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
    public ResponseEntity<?> joinTeam(
            @RequestBody TeamMember request) {

        // STEP 1: Authenticate user and group
        Authentication authentication =
                authenticationManager.authenticate(
                        new GroupAuthenticationToken(
                                request.getUserName(),
                                request.getGroupId()
                        )
                );

        String userName = authentication.getName();

        String groupId =
                (String) authentication.getCredentials();

        // STEP 2: Retrieve group from MongoDB
        Group group =
                groupRepository.findByGroupId(groupId);

        if (group == null) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Group not found"));
        }

        // STEP 3: Prevent duplicate membership
        boolean alreadyMember = group.getTeamMembers()
                .stream()
                .anyMatch(member ->
                        member.getUserName()
                                .equalsIgnoreCase(userName));

        if (!alreadyMember) {

            // Adapt this constructor to your existing TeamMember model
            TeamMember newMember = new TeamMember();
            newMember.setUserName(userName);

            group.getTeamMembers().add(newMember);

            groupRepository.save(group);
        }

        // STEP 4: Generate JWT
        String token =
                jwtService.generateToken(userName, groupId);

        // STEP 5: Return response
        return ResponseEntity.ok(
                Map.of(
                        "message", "Successfully joined group",
                        "userName", userName,
                        "groupId", groupId,
                        "token", token
                )
        );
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
