const VALID_IMAGE_TYPES = ["image/jpg", "image/jpeg", "image/png", "image/webp"];

const updateProduct = (id, data) =>
  axios.post(`/admin/product/${id}`, data).then((response) => {
    if (!response.data || !response.data.data) throw new Error("update failed");
    return response.data.data;
  });

$(function () {
  $("#process-btn").on("click", () => {
    $(".dish-container").slideDown(400);
    $("#process-btn").hide();
  });

  $("#cancel-btn").on("click", () => {
    $(".dish-container").slideUp(200);
    $("#process-btn").show();
  });

  // Status: PAUSE / PROCESS / DELETE
  $(".new-product-status").on("change", async function () {
    const select = $(this);
    const productStatus = select.val();
    try {
      await updateProduct(this.id, { productStatus });
      select.removeClass("PAUSE PROCESS DELETE").addClass(productStatus).blur();
    } catch (err) {
      console.log(err);
      alert("Watch update failed!");
    }
  });

  // Price and stock, saved when the field loses focus
  $(".product-field").on("change", async function () {
    const input = $(this);
    const value = Number(input.val());
    if (!(value >= 0)) {
      alert("Please enter a positive number!");
      return;
    }
    try {
      await updateProduct(input.data("id"), { [input.data("field")]: value });
      input.addClass("saved");
      setTimeout(() => input.removeClass("saved"), 1200);
    } catch (err) {
      console.log(err);
      alert("Watch update failed!");
    }
  });
});

function validateForm() {
  const required = [
    ".product-name",
    ".product-price",
    ".product-left-count",
    ".product-case-size",
    ".product-desc",
  ];
  const missing = required.some((selector) => !$(selector).val());
  if (missing) {
    alert("Please insert all required details!");
    return false;
  }
  return true;
}

function previewFileHandler(input, order) {
  const file = input.files[0];
  if (!file) return;
  if (!VALID_IMAGE_TYPES.includes(file.type)) {
    alert("Please insert only jpeg, jpg, png or webp!");
    input.value = "";
    return;
  }
  const reader = new FileReader();
  reader.onload = function () {
    $(`#image-section-${order}`).attr("src", reader.result).removeClass("placeholder");
  };
  reader.readAsDataURL(file);
}
