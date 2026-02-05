Drupal.behaviors.GalleryAccessibility = {
    initAccessibility: function () {
        var ENTER_KEY = 13;
        var videoWrapper = $(".tau-main-page-image");
        var moreGalleriesWrapper = $(".view-image-gallery");
        var galleriesIndexWrapper = $(".view-galleries");
        var videoTitle = videoWrapper.find(".youtube_image").first().attr("title");
        videoWrapper
            .attr("role", "button")
            .attr("tabindex", "0")
            .attr("aria-label", Drupal.t("Video") + ": " + videoTitle);
        moreGalleriesWrapper
            .find(".tau-box-inner .tau-box-image a,.tau-box-inner .text-content a")
            .attr({ tabindex: "-1", "aria-hidden": true, role: "presentation" });
        var galleriesContent = galleriesIndexWrapper.find(".view-content");
        var galleriesContentRows = galleriesIndexWrapper.find(".views-row");
        galleriesContent.children().removeAttr("role");
        galleriesContent.attr("role", "list");
        galleriesContentRows
            .attr("role", "listitem")
            .find(".tau-overlay-image-image a, .tau-overlay-image-desc a")
            .attr({ role: "presentation", "aria-hidden": true, tabindex: "-1" });
        var imageGalleryArrowLeft = $(".gallery_main_pic_arrow_right");
        var imageGalleryArrowRight = $(".gallery_main_pic_arrow_left");
        var imageGalleryBottomNav = $(".image_gallery_slider_main_photos");
        imageGalleryArrowLeft.attr({ role: "button", "aria-label": Drupal.t("Left"), tabindex: 0 });
        imageGalleryArrowRight.attr({
            role: "button",
            "aria-label": Drupal.t("Right"),
            tabindex: 0,
        });
        imageGalleryArrowRight.keydown(function (e) {
            if (e.keyCode == ENTER_KEY) {
                imageGalleryArrowRight.trigger("click");
            }
        });
        imageGalleryArrowLeft.keydown(function (e) {
            if (e.keyCode == ENTER_KEY) {
                imageGalleryArrowLeft.trigger("click");
            }
        });
        imageGalleryBottomNav.attr({ tabindex: "-1", "aria-hidden": true });
    },
    attach: function (context, settings) {
        this.initAccessibility();
    },
}; /*})'"*/
