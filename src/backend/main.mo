import Text "mo:core/Text";
import Iter "mo:core/Iter";
import Map "mo:core/Map";
import Order "mo:core/Order";
import Array "mo:core/Array";
import Blob "mo:core/Blob";
import Int "mo:core/Int";
import Time "mo:core/Time";
import Runtime "mo:core/Runtime";
import List "mo:core/List";
import Principal "mo:core/Principal";

import MixinStorage "blob-storage/Mixin";
import Storage "blob-storage/Storage";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  type Image = {
    id : Text;
    creator : Principal;
    blob : Storage.ExternalBlob;
    title : Text;
    isLocked : Bool;
    pinHash : ?Blob;
    uploadTime : Time.Time;
  };

  module Image {
    public func compareByTitle(image1 : Image, image2 : Image) : Order.Order {
      Text.compare(image1.title, image2.title);
    };
  };

  func padPIN(pin : Int) : Text {
    let pinText = pin.toText();
    if (pinText.size() == 3) { "0" # pinText } else { pinText };
  };

  let images = Map.empty<Text, Image>();
  let accessControlState = AccessControl.initState();

  include MixinAuthorization(accessControlState);
  include MixinStorage();

  public query ({ caller }) func getUnlockedImages() : async [Image] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view images");
    };
    images.values().filter(func(image) { image.creator == caller and not image.isLocked }).toArray();
  };

  public query ({ caller }) func getLockedImagesMetadata() : async [(Text, (Storage.ExternalBlob, Text))] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view images");
    };
    images.entries().toArray().filter(
      func((id, image)) { image.creator == caller }
    ).map(
      func((id, image)) { (id, (image.blob, image.title)) }
    );
  };

  public shared ({ caller }) func unlockImage(blobId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can unlock images");
    };

    let image = switch (images.get(blobId)) {
      case (null) { Runtime.trap("Image not found") };
      case (?img) { img };
    };

    if (image.creator != caller) {
      Runtime.trap("You are not the owner of this image");
    };

    if (not image.isLocked) {
      Runtime.trap("You don't need to enter a PIN for unlocked images.");
    };

    images.add(
      blobId,
      {
        id = image.id;
        blob = image.blob;
        title = image.title;
        isLocked = false;
        pinHash = null;
        creator = image.creator;
        uploadTime = image.uploadTime;
      },
    );
  };

  public shared ({ caller }) func lockImage(blobId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can lock images");
    };

    let image = switch (images.get(blobId)) {
      case (null) { Runtime.trap("Image not found") };
      case (?img) { img };
    };

    if (image.creator != caller) {
      Runtime.trap("You are not the owner of this image");
    };

    images.add(
      blobId,
      {
        id = blobId;
        blob = image.blob;
        title = image.title;
        isLocked = true;
        pinHash = null;
        creator = image.creator;
        uploadTime = image.uploadTime;
      },
    );
  };

  public shared ({ caller }) func uploadImage(title : Text, blob : Storage.ExternalBlob) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can upload images");
    };

    let id = caller.toText();

    let newImage : Image = {
      id;
      blob;
      title;
      isLocked = false;
      pinHash = null;
      creator = caller;
      uploadTime = Time.now();
    };

    images.add(id, newImage);
    id;
  };

  public shared ({ caller }) func deleteImage(blobId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete images");
    };

    let image = switch (images.get(blobId)) {
      case (null) { Runtime.trap("Image not found") };
      case (?img) { img };
    };

    if (image.creator != caller) {
      Runtime.trap("You are not the owner of this image");
    };

    images.remove(blobId);
  };

  public query ({ caller }) func getAllUserImages() : async [Image] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view images");
    };
    images.filter(func(_, img) { img.creator == caller }).values().toArray();
  };

  public query ({ caller }) func getImage(blobId : Text) : async ?Image {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view images");
    };

    switch (images.get(blobId)) {
      case (null) { null };
      case (?image) {
        if (image.creator == caller) {
          ?image;
        } else {
          Runtime.trap("You are not the owner of this image");
        };
      };
    };
  };

  public query ({ caller }) func getAllImages() : async [Image] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view images");
    };
    images.values().filter(func(img) { img.creator == caller }).toArray();
  };

  public query ({ caller }) func getAllImagesByTitle() : async [Image] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view images");
    };
    images.values().filter(func(img) { img.creator == caller }).toArray().sort(Image.compareByTitle);
  };
};
