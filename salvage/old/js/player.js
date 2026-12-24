function player(){
	var playerState = "hidden";
	var $this 		= this;
	var slideSpeed	= 700;
	var player 		= null;

	var myPlayerData,
		fixFlash_mp4, // Flag: The m4a and m4v Flash player gives some old currentTime values when changed.
		fixFlash_mp4_id, // Timeout ID used with fixFlash_mp4
		ignore_timeupdate, // Flag used with fixFlash_mp4
		
		options = {
			swfPath: 			"media/jplayer.swf",
			supplied: 			"mp3",
			volume: 			0.6,
			verticalVolume:		true,
			
			cssSelectorAncestor: "",
			cssSelector:{
				currentTime: 		".progress",
				duration: 			".duration",
				volumeBar:			".h_player_volume",
				volumeBarValue: 	".h_player_volume_value",
				playBar:			".vmusic_progress",
				seekBar:			".vmusic_progress_navigate"
			}
		};

	this.init = function(){
		player = $("#player_holder");

		// Instance jPlayer
		player.jPlayer(options);

	}

	this.play = function(track_id){
		//if player is hidded show it
		if(playerState == "hidden")
			$this.showPlayer();

		//fetch track data
		$.ajax({
			type:		"POST",
			cache: 		false,
			url: 		"track-action/get_track",
			data:		{track_id: track_id},
			dataType:	"json",
			success: 	function(data, status, xml){
				$(".header_track_wave").attr("src", data.wave);
				
				player.jPlayer("setMedia", {
					mp3: data.track_path
				});

				$(".h_player_track_cover").attr("src", data.picture_thumb);

				player.jPlayer("play");
			},
			
			//something went wrong
			error:		function(xml, status, error){
				alert("Error: " + xml );
			}
		});
	}

	this.showPlayer = function(){
		padding = $("#header").actual("height") + $(".h_player_actions_container").actual("height") + $("#player_container").actual("height") -1;

		$("#player_container, .h_player_actions_container")
			.stop(true, true)
			.fadeIn({
				duration: slideSpeed, 
				queue: false 
			})
			.css('display', 'none')
			.slideDown(slideSpeed);

			//slide content down
			$(".content_container").animate({
				paddingTop: padding
			}, slideSpeed);

			helper_align_vertically(".h_player_track_cover");

			playerState = "visible";
	}
}
