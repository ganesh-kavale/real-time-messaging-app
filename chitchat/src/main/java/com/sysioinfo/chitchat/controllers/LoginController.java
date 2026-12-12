//package com.sysioinfo.chitchat.controllers;
//
//import com.sysioinfo.chitchat.entities.Group;
//import com.sysioinfo.chitchat.entities.Message;
//import com.sysioinfo.chitchat.entities.TeamMember;
//import com.sysioinfo.chitchat.repositories.GroupRepository;
//import org.springframework.beans.factory.annotation.Autowired;
//import org.springframework.http.HttpStatus;
//import org.springframework.http.ResponseEntity;
//import org.springframework.security.authentication.AuthenticationManager;
//import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
//import org.springframework.web.bind.annotation.*;
//
//import java.util.List;
//
//@RestController
//@RequestMapping
//@CrossOrigin("http://localhost:5174,\n" +
//        "http://localhost:8017")
//public class LoginController {
//
//    @Autowired
//    private GroupRepository groupRepository;
//
//    @Autowired
//    private AuthenticationManager authenticationManager;
//
//
//    //get room: join // for checking groups availability
//    @PostMapping("/auth/login")
//    public ResponseEntity<?> joinRoom11(
//            @RequestBody TeamMember teamMember
//    ) {
//        System.out.println("Password matches: API CALLED");
//        Group group = groupRepository.findByGroupId(teamMember.getGroupId());
//        if (group == null) {
//            return ResponseEntity.badRequest()
//                    .body("Group not found!!");
//        }
//
//        group.getTeamMembers().add(newTeamMember(teamMember));
//        groupRepository.save(group);
//
//
//        authenticationManager.authenticate(
//                new UsernamePasswordAuthenticationToken("Checks", "null"));
//
//        return ResponseEntity.ok(group);
//
////Kept code for noneMatch method of stream understanding thst returns boolean
////        if (group.getTeamMembers().stream()
////                .noneMatch(member -> member.getUserName()
////                        .equals(teamMember.getUserName()))) {
////
////            group.getTeamMembers().add(newTeamMember(teamMember));
////            groupRepository.save(group);
////        }
////        return ResponseEntity.ok(group);
//    }
//
//    //get messages of room
//
//
//    public TeamMember newTeamMember(TeamMember team) {
//
//        TeamMember newTeamMember = new TeamMember();
//        newTeamMember.setUserName(team.getUserName());
//        return newTeamMember;
//    }
//
//
//
//}
