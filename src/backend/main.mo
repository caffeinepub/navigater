import Map "mo:core/Map";
import Text "mo:core/Text";
import List "mo:core/List";
import Iter "mo:core/Iter";
import Order "mo:core/Order";
import Array "mo:core/Array";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";

actor {
  // Access Control
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Data types
  public type PersonalInfo = {
    ageRange : Text;
    gender : Text;
    location : Text;
  };

  public type MedicalHistory = {
    conditions : [Text];
    medications : [Text];
    allergies : [Text];
    pastProcedures : [Text];
  };

  public type Vitals = {
    bloodPressure : Text;
    heartRate : Nat;
    breathingRate : Nat;
    temperature : Float;
  };

  public type TriageSession = {
    sessionId : Text;
    userId : ?Principal;
    language : Text;
    personalInfo : PersonalInfo;
    medicalHistory : MedicalHistory;
    vitals : Vitals;
    bodyPart : Text;
    symptoms : [(Text, Text)];
    triageResult : ?({ #red; #yellow; #green }, Text);
    createdAt : Nat;
    updatedAt : Nat;
  };

  public type UserProfile = {
    name : Text;
  };

  // Storage
  let sessions = Map.empty<Text, TriageSession>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  // User Profile Functions
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Create new session
  public shared ({ caller }) func createSession(session : TriageSession) : async Text {
    let sessionId = "session_" # Nat.toText(session.createdAt);
    
    // Validate userId field matches caller for authenticated users
    let validatedUserId : ?Principal = switch (session.userId) {
      case (null) {
        // Guest session - ensure caller is actually anonymous
        if (caller.isAnonymous()) {
          null;
        } else {
          // Authenticated user trying to create guest session - convert to user session
          ?caller;
        };
      };
      case (?userId) {
        // User session - must match caller unless admin
        if (userId == caller or AccessControl.isAdmin(accessControlState, caller)) {
          ?userId;
        } else {
          Runtime.trap("Unauthorized: Cannot create session for another user");
        };
      };
    };

    let newSession : TriageSession = {
      session with
      sessionId;
      userId = validatedUserId;
      createdAt = session.createdAt;
      updatedAt = session.createdAt;
    };
    sessions.add(sessionId, newSession);
    sessionId;
  };

  // Update existing session
  public shared ({ caller }) func updateSession(sessionId : Text, session : TriageSession) : async () {
    switch (sessions.get(sessionId)) {
      case (null) { Runtime.trap("Session not found") };
      case (?existing) {
        // Check authorization based on session type
        switch (existing.userId) {
          case (null) {
            // Guest sessions are ephemeral and cannot be updated
            Runtime.trap("Unauthorized: Guest sessions cannot be updated");
          };
          case (?userId) {
            // User sessions can only be updated by owner or admin
            if (userId != caller and not AccessControl.isAdmin(accessControlState, caller)) {
              Runtime.trap("Unauthorized: Can only update your own session");
            };
          };
        };

        // Ensure userId cannot be changed
        let updatedSession : TriageSession = {
          session with
          sessionId;
          userId = existing.userId;
          createdAt = existing.createdAt;
          updatedAt = session.createdAt;
        };
        sessions.add(sessionId, updatedSession);
      };
    };
  };

  // Get session by ID
  public query ({ caller }) func getSession(sessionId : Text) : async TriageSession {
    switch (sessions.get(sessionId)) {
      case (null) { Runtime.trap("Session not found") };
      case (?session) {
        // Check authorization based on session type
        switch (session.userId) {
          case (null) {
            // Guest sessions are ephemeral and cannot be retrieved
            Runtime.trap("Unauthorized: Guest sessions cannot be retrieved");
          };
          case (?userId) {
            // User sessions can only be accessed by owner or admin
            if (userId != caller and not AccessControl.isAdmin(accessControlState, caller)) {
              Runtime.trap("Unauthorized: Can only access your own session");
            };
          };
        };
        session;
      };
    };
  };

  // List all sessions for current user (authenticated users only)
  public query ({ caller }) func listUserSessions() : async [TriageSession] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can list sessions");
    };

    let userSessions = List.empty<TriageSession>();
    for ((_, session) in sessions.entries()) {
      switch (session.userId) {
        case (null) { () };
        case (?userId) {
          if (userId == caller) {
            userSessions.add(session);
          };
        };
      };
    };
    
    userSessions.toArray().sort(
      func(a, b) {
        Int.compare(b.updatedAt, a.updatedAt);
      }
    );
  };

  // Admin: List all sessions (for analytics etc.)
  public query ({ caller }) func listAllSessions() : async [TriageSession] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can list all sessions");
    };
    
    sessions.values().toArray().sort(
      func(a, b) {
        Int.compare(b.updatedAt, a.updatedAt);
      }
    );
  };
};
