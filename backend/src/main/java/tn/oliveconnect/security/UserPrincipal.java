package tn.oliveconnect.security;

import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import tn.oliveconnect.entity.enums.Role;
import tn.oliveconnect.entity.enums.TypeResponsable;

import java.util.ArrayList;
import java.util.Collection;
import java.util.List;

public class UserPrincipal {

    private final String id;
    private final String email;
    private final Role role;
    private final TypeResponsable typeResponsable;
    private final List<GrantedAuthority> authorities;

    public UserPrincipal(String id, String email, Role role, TypeResponsable typeResponsable) {
        this.id = id;
        this.email = email;
        this.role = role;
        this.typeResponsable = typeResponsable;
        List<GrantedAuthority> list = new ArrayList<>();
        list.add(new SimpleGrantedAuthority("ROLE_" + role.name()));
        if (typeResponsable != null) {
            list.add(new SimpleGrantedAuthority("ROLE_" + typeResponsable.name()));
        }
        this.authorities = List.copyOf(list);
    }

    public String getId() { return id; }
    public String getEmail() { return email; }
    public Role getRole() { return role; }
    public TypeResponsable getTypeResponsable() { return typeResponsable; }
    public Collection<? extends GrantedAuthority> getAuthorities() { return authorities; }
}
