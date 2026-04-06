import HashMap "mo:base/HashMap";
import Text "mo:base/Text";
import Nat "mo:base/Nat";
import Nat32 "mo:base/Nat32";
import Array "mo:base/Array";
import Iter "mo:base/Iter";
import Time "mo:base/Time";
import Int "mo:base/Int";

persistent actor {

  // ---- Types ----

  type Role = { #Employee; #Admin };

  type User = {
    id: Nat;
    fullName: Text;
    phone: Text;
    username: Text;
    passwordHash: Text;
    role: Role;
  };

  type LeaveStatus = { #Pending; #Approved; #Rejected };

  type LeaveRequest = {
    id: Nat;
    userId: Nat;
    employeeName: Text;
    leaveType: Text;
    startDate: Text;
    endDate: Text;
    reason: Text;
    status: LeaveStatus;
    remark: Text;
    appliedAt: Int;
    updatedAt: Int;
  };

  type UserPublic = {
    id: Nat;
    fullName: Text;
    phone: Text;
    username: Text;
    role: Role;
  };

  type LoginResult = {
    #ok: { token: Text; user: UserPublic };
    #err: Text;
  };

  type RegisterResult = {
    #ok: UserPublic;
    #err: Text;
  };

  type LeaveResult = {
    #ok: LeaveRequest;
    #err: Text;
  };

  type SimpleResult = {
    #ok: Text;
    #err: Text;
  };

  // ---- Stable storage ----

  var nextUserId: Nat = 1;
  var nextLeaveId: Nat = 1;
  var usersEntries: [(Text, User)] = [];
  var sessionsEntries: [(Text, Nat)] = [];
  var leavesEntries: [(Nat, LeaveRequest)] = [];
  var adminSeeded: Bool = false;
  var adminPasswordVersion: Nat = 0;

  // ---- In-memory HashMaps (transient) ----

  transient let users = HashMap.fromIter<Text, User>(
    usersEntries.vals(), 10, Text.equal, Text.hash
  );

  transient let sessions = HashMap.fromIter<Text, Nat>(
    sessionsEntries.vals(), 10, Text.equal, Text.hash
  );

  transient let leaves = HashMap.fromIter<Nat, LeaveRequest>(
    leavesEntries.vals(), 20, Nat.equal,
    func(n: Nat) : Nat32 { Nat32.fromNat(n % 2147483647) }
  );

  // ---- Seed default admin (once) ----

  if (not adminSeeded) {
    users.put("admin", {
      id = 0;
      fullName = "Administrator";
      phone = "";
      username = "admin";
      passwordHash = "admin05";
      role = #Admin;
    });
    adminSeeded := true;
  };

  // ---- Upgrade hooks ----

  system func preupgrade() {
    usersEntries := Iter.toArray(users.entries());
    sessionsEntries := Iter.toArray(sessions.entries());
    leavesEntries := Iter.toArray(leaves.entries());
  };

  system func postupgrade() {
    usersEntries := [];
    sessionsEntries := [];
    leavesEntries := [];
    // Force-update admin password to admin05 if not yet done
    if (adminPasswordVersion < 1) {
      switch (users.get("admin")) {
        case (?a) {
          users.put("admin", {
            id = a.id;
            fullName = a.fullName;
            phone = a.phone;
            username = a.username;
            passwordHash = "admin05";
            role = a.role;
          });
        };
        case null {};
      };
      adminPasswordVersion := 1;
    };
  };

  // ---- Helpers ----

  func generateToken(username: Text, time: Int) : Text {
    username # "-" # Int.toText(time)
  };

  func toPublic(u: User) : UserPublic {
    { id = u.id; fullName = u.fullName; phone = u.phone; username = u.username; role = u.role }
  };

  func getSessionUser(token: Text) : ?User {
    switch (sessions.get(token)) {
      case null null;
      case (?uid) {
        for ((_, u) in users.entries()) {
          if (u.id == uid) return ?u;
        };
        null
      };
    };
  };

  // ---- Auth endpoints ----

  // Registration only creates Employee accounts; Admin cannot be registered via this endpoint
  public func register(fullName: Text, phone: Text, username: Text, password: Text, _roleStr: Text) : async RegisterResult {
    switch (users.get(username)) {
      case (?_) { #err("Username already taken") };
      case null {
        let uid = nextUserId;
        nextUserId += 1;
        let newUser : User = {
          id = uid;
          fullName;
          phone;
          username;
          passwordHash = password;
          role = #Employee;
        };
        users.put(username, newUser);
        #ok(toPublic(newUser))
      };
    };
  };

  public func login(username: Text, password: Text) : async LoginResult {
    switch (users.get(username)) {
      case null { #err("Invalid username or password") };
      case (?u) {
        if (u.passwordHash != password) {
          #err("Invalid username or password")
        } else {
          // Each login creates its own session token, allowing multi-device login
          let token = generateToken(username, Time.now());
          sessions.put(token, u.id);
          #ok({ token; user = toPublic(u) })
        };
      };
    };
  };

  public func logout(token: Text) : async SimpleResult {
    sessions.delete(token);
    #ok("Logged out")
  };

  public query func getProfile(token: Text) : async ?UserPublic {
    switch (getSessionUser(token)) {
      case null null;
      case (?u) ?toPublic(u);
    };
  };

  // Change password — does NOT invalidate other device sessions (multi-device friendly)
  public func changePassword(token: Text, currentPassword: Text, newPassword: Text) : async SimpleResult {
    switch (getSessionUser(token)) {
      case null { #err("Not authenticated") };
      case (?u) {
        if (u.passwordHash != currentPassword) {
          #err("Current password is incorrect")
        } else if (Text.size(newPassword) < 4) {
          #err("New password must be at least 4 characters")
        } else {
          users.put(u.username, {
            id = u.id;
            fullName = u.fullName;
            phone = u.phone;
            username = u.username;
            passwordHash = newPassword;
            role = u.role;
          });
          #ok("Password changed successfully")
        }
      };
    };
  };

  // ---- Leave endpoints ----

  public func applyLeave(token: Text, leaveType: Text, startDate: Text, endDate: Text, reason: Text) : async LeaveResult {
    switch (getSessionUser(token)) {
      case null { #err("Not authenticated") };
      case (?u) {
        let lid = nextLeaveId;
        nextLeaveId += 1;
        let req : LeaveRequest = {
          id = lid;
          userId = u.id;
          employeeName = u.fullName;
          leaveType;
          startDate;
          endDate;
          reason;
          status = #Pending;
          remark = "";
          appliedAt = Time.now();
          updatedAt = Time.now();
        };
        leaves.put(lid, req);
        #ok(req)
      };
    };
  };

  public query func getMyLeaves(token: Text) : async [LeaveRequest] {
    switch (getSessionUser(token)) {
      case null { [] };
      case (?u) {
        let arr = Iter.toArray(leaves.vals());
        Array.filter(arr, func(l: LeaveRequest) : Bool { l.userId == u.id })
      };
    };
  };

  public query func getAllLeaves(token: Text) : async { #ok: [LeaveRequest]; #err: Text } {
    switch (getSessionUser(token)) {
      case null { #err("Not authenticated") };
      case (?u) {
        switch (u.role) {
          case (#Admin) { #ok(Iter.toArray(leaves.vals())) };
          case (#Employee) { #err("Access denied") };
        };
      };
    };
  };

  public func approveLeave(token: Text, leaveId: Nat, remark: Text) : async SimpleResult {
    switch (getSessionUser(token)) {
      case null { #err("Not authenticated") };
      case (?u) {
        switch (u.role) {
          case (#Employee) { #err("Access denied") };
          case (#Admin) {
            switch (leaves.get(leaveId)) {
              case null { #err("Leave request not found") };
              case (?l) {
                leaves.put(leaveId, {
                  id = l.id;
                  userId = l.userId;
                  employeeName = l.employeeName;
                  leaveType = l.leaveType;
                  startDate = l.startDate;
                  endDate = l.endDate;
                  reason = l.reason;
                  status = #Approved;
                  remark;
                  appliedAt = l.appliedAt;
                  updatedAt = Time.now();
                });
                #ok("Leave approved")
              };
            };
          };
        };
      };
    };
  };

  public func rejectLeave(token: Text, leaveId: Nat, remark: Text) : async SimpleResult {
    switch (getSessionUser(token)) {
      case null { #err("Not authenticated") };
      case (?u) {
        switch (u.role) {
          case (#Employee) { #err("Access denied") };
          case (#Admin) {
            switch (leaves.get(leaveId)) {
              case null { #err("Leave request not found") };
              case (?l) {
                leaves.put(leaveId, {
                  id = l.id;
                  userId = l.userId;
                  employeeName = l.employeeName;
                  leaveType = l.leaveType;
                  startDate = l.startDate;
                  endDate = l.endDate;
                  reason = l.reason;
                  status = #Rejected;
                  remark;
                  appliedAt = l.appliedAt;
                  updatedAt = Time.now();
                });
                #ok("Leave rejected")
              };
            };
          };
        };
      };
    };
  };


  public func deleteLeave(token: Text, leaveId: Nat) : async SimpleResult {
    switch (getSessionUser(token)) {
      case null { #err("Not authenticated") };
      case (?u) {
        switch (leaves.get(leaveId)) {
          case null { #err("Leave request not found") };
          case (?l) {
            switch (u.role) {
              case (#Admin) {
                leaves.delete(leaveId);
                #ok("Leave request deleted")
              };
              case (#Employee) {
                if (l.userId != u.id) {
                  #err("Access denied")
                } else if (l.status != #Pending) {
                  #err("Only pending requests can be deleted")
                } else {
                  leaves.delete(leaveId);
                  #ok("Leave request deleted")
                }
              };
            };
          };
        };
      };
    };
  };

  public query func getAllUsers(token: Text) : async { #ok: [UserPublic]; #err: Text } {
    switch (getSessionUser(token)) {
      case null { #err("Not authenticated") };
      case (?u) {
        switch (u.role) {
          case (#Admin) {
            let arr = Iter.toArray(users.vals());
            #ok(Array.map(arr, toPublic))
          };
          case (#Employee) { #err("Access denied") };
        };
      };
    };
  };

};
