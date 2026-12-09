$(function () {

  var labels = {
    name: "Full name", email: "Email", phone: "Phone", dob: "Date of birth",
    gender: "Gender", course: "Course", address: "Address"
  };

  function setError(key, msg) {
    var $f = $("[name='" + key + "']").first().closest(".field");
    $f.find(".err").text(msg || "");
    $f.find("input[type=text],input[type=email],input[type=tel],input[type=date],select,textarea")
      .toggleClass("invalid", !!msg);
  }

  function clearErrors() {
    $(".err").text("");
    $(".invalid").removeClass("invalid");
  }

  // Client-side validation (the server validates again)
  function validate(d) {
    var e = {};
    if (d.name.length < 2) e.name = "Please enter your full name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) e.email = "Enter a valid email address.";
    if (!/^[0-9]{10}$/.test(d.phone)) e.phone = "Enter a 10-digit phone number.";
    if (!d.dob) e.dob = "Select your date of birth.";
    if (!d.gender) e.gender = "Choose an option.";
    if (!d.course) e.course = "Select a course.";
    if (d.address.length < 5) e.address = "Please enter your address.";
    if (!d.agree) e.agree = "You must confirm to continue.";
    return e;
  }

  function showErrors(errors) {
    $.each(errors, function (k, msg) { setError(k, msg); });
  }

  function render(data, ref) {
    var $dl = $("#details").empty();
    $.each(labels, function (key, label) {
      // .text() escapes the value, so user input can't inject HTML
      var $row = $("<div>")
        .append($("<dt>").text(label))
        .append($("<dd>").text(data[key]));
      $dl.append($row);
    });
    $("#refLine").text("Reference no. " + ref);
    $("#formView").prop("hidden", true);
    $("#resultView").prop("hidden", false);
  }

  $("#regForm").on("submit", function (ev) {
    ev.preventDefault();
    clearErrors();

    var d = {
      name: $.trim($("#name").val()),
      email: $.trim($("#email").val()),
      phone: $.trim($("#phone").val()),
      dob: $("#dob").val(),
      gender: $("input[name=gender]:checked").val() || "",
      course: $("#course").val(),
      address: $.trim($("#address").val()),
      agree: $("#agree").is(":checked") ? "1" : ""
    };

    var errors = validate(d);
    if (!$.isEmptyObject(errors)) { showErrors(errors); return; }

    var $btn = $("#submitBtn").prop("disabled", true).text("Submitting...");

    $.ajax({ url: "submit.php", method: "POST", data: d, dataType: "json" })
      .done(function (res) {
        if (res.success) { render(res.data, res.ref); }
        else { showErrors(res.errors || {}); }
      })
      .fail(function () {
        alert("Could not reach the server. Please try again.");
      })
      .always(function () {
        $btn.prop("disabled", false).text("Register");
      });
  });

  $("#printBtn").on("click", function () { window.print(); });

  $("#newBtn").on("click", function () {
    $("#regForm")[0].reset();
    clearErrors();
    $("#resultView").prop("hidden", true);
    $("#formView").prop("hidden", false);
  });

});
