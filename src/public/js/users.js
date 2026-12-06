$(function () {
  $(".member-status").on("change", function () {
    const select = $(this);
    const memberStatus = select.val();

    axios
      .post("/admin/user/edit", { _id: this.id, memberStatus })
      .then((response) => {
        if (!response.data || !response.data.data) throw new Error("failed");
        select.removeClass("ACTIVE BLOCK DELETE").addClass(memberStatus).blur();
      })
      .catch((err) => {
        console.log(err);
        alert("Customer update failed!");
      });
  });
});
