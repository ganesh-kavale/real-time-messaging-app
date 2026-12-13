package com.sysioinfo.chitchat.service;

import org.springframework.security.authentication.AbstractAuthenticationToken;
import org.springframework.security.core.authority.AuthorityUtils;

public class GroupAuthenticationToken
        extends AbstractAuthenticationToken {

    private final String userName;
    private final String groupId;

    // Unauthenticated token
    public GroupAuthenticationToken(
            String userName,
            String groupId) {

        super(AuthorityUtils.NO_AUTHORITIES);

        this.userName = userName;
        this.groupId = groupId;

        setAuthenticated(false);
    }

    // Authenticated token
    public GroupAuthenticationToken(
            String userName,
            String groupId,
            boolean authenticated) {

        super(AuthorityUtils.createAuthorityList("ROLE_USER"));

        this.userName = userName;
        this.groupId = groupId;

        setAuthenticated(authenticated);
    }

    @Override
    public Object getPrincipal() {
        return userName;
    }

    @Override
    public Object getCredentials() {
        return groupId;
    }
}