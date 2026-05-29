package com.vote.config;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.web.servlet.HandlerInterceptor;

public class AdminTokenInterceptor implements HandlerInterceptor {
  private final VoteProperties properties;

  public AdminTokenInterceptor(VoteProperties properties) {
    this.properties = properties;
  }

  @Override
  public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws Exception {
    String configured = properties.getAdminToken();
    if (configured == null || configured.isBlank()) {
      return true;
    }
    String provided = request.getHeader("x-admin-token");
    if (configured.equals(provided)) {
      return true;
    }
    response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
    response.setContentType("application/json;charset=UTF-8");
    response.getWriter().write("{\"message\":\"Admin token required\"}");
    return false;
  }
}
