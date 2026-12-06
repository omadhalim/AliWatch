const VALID_IMAGE_TYPES = ["image/jpg", "image/jpeg", "image/png", "image/webp"];

$(function () {
  $(".upload-hidden").on("change", function () {
    const file = this.files[0];
    if (!file) return;
    if (!VALID_IMAGE_TYPES.includes(file.type)) {
      alert("Please insert only jpeg, jpg, png or webp!");
      this.value = "";
      return;
    }
    $(".upload-img-frame").attr("src", URL.createObjectURL(file));
  });
});

function validateSignupForm() {
  const memberNick = $(".member-nick").val(),
    memberPhone = $(".member-phone").val(),
    memberPassword = $(".member-password").val(),
    confirmPassword = $(".confirm-password").val();

  if (!memberNick || !memberPhone || !memberPassword || !confirmPassword) {
    alert("Please insert all required inputs!");
    return false;
  }

  if (memberPassword !== confirmPassword) {
    alert("Password differs, please check!");
    return false;
  }

  const file = $(".member-image").get(0).files[0];
  if (!file) {
    alert("Please upload the store logo!");
    return false;
  }

  return true;
}
