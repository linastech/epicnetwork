<div class="vmusic_header">
	<div class="vmusic_cover">
		<div class="vmusic_cover_wrapper">
			<img src="<?php echo $data['path_thumb']; ?>" />
		</div>
		
		<span class="light_color">Uploaded by</span>
		<span class="dark_color">
			<a href="<?php echo $author['username']; ?>">
				<?php echo $author['username']; ?>
			</a>
		</span>
		<span class="light_color">on  <?php echo Time::parse_date($data['date']); ?></span>
	</div>
	
	<div class="vmusic_track">
		<h3><?php echo $data['title']; ?></h3>
		<div class="vmusic_rank"></div>
		<div class="vmusic_tools">
			<button class="vmusic_tools_replay"></button>
			<button class="vmusic_tools_comment"></button>
			
			<div class="vmusic_tools_volume_wrapper">
				<button class="vmusic_tools_volume"></button>

				<div class="vmusic_tools_volume_container">
					<div class="vmusic_tools_volume_bar_slider"></div>
					<div class="vmusic_tools_volume_bar"></div>
				</div>
			</div>

			<div class="vmusic_tools_info"><?php echo $data['category']; ?></div>
			<div class="vmusic_tools_info">|</div>
			<div class="vmusic_tools_info">BPM <?php echo (isset($data['bpm']) ? $data['bpm'] : "150"); ?></div>
		</div>
		
		<span class="vmusic_player"></span>
		<div class="vmusic_track_container">
			<button
				class="vmusic_play_button vmusic_play" 
				id="<?php echo $data['track_path']; ?>" 
				data-title="<?php echo htmlspecialchars($data['title']); ?>"
				data-cover="<?php echo $data['path_thumb']; ?>"
			>
				Play
			</button>
			
			<div class="vmusic_progress_navigate">
				<img src="<?php echo $data['wave_path']; ?>" />
			</div>
			<div class="vmusic_progress">
				<div class="vmusic_progress_time">0:00</div>
			</div>
		</div>

		<button data-id="<?php echo $track_id; ?>" class="music_page_like vmusic_like <?php echo $active_like; ?>"></button>
		<button data-id="<?php echo $track_id; ?>" class="music_page_like vmusic_dislike <?php echo $active_dislike; ?>"></button>

		<button data-id="<?php echo $track_id; ?>" class="vmusic_fav <?php echo $active_favorite; ?>"></button>
		<a href="actions/download/<?php echo base64_encode($data['track_path']); ?>/<?php echo $data['title']; ?>" class="vmusic_download displayInline"></a>
		
		<button class="vmusic_mix"></button>
		<button class="vmusic_follow"></button>
		<button class="vmusic_report"></button>
		
		<div class="vmusic_stats_container">
			<h3><?php echo $counters['views']; ?></h3>
			<p><span class="music_page_likes"><?php echo $counters['likes']; ?></span> likes</p>
			<p><span class="music_page_dislikes"><?php echo $counters['dislikes']; ?></span> dislikes</p>
			<p><?php echo $counters['comments']; ?> comments</p>
			<p><span class="music_page_favourites"><?php echo $counters['favorites']; ?></span> favourites</p>
		</div>
	</div>
	
	<div class="vmusic_footer">
		<div class="vmusic_description light_color">
			<?php echo $data['description']; ?>
		</div>
	</div>

	<div class="vmusic_write_comment">

		<textarea class="meme_write_comment light_color write_comment"  tabindex="1" id="<?php echo $track_id; ?>" data-reply-id="null" >Leave a comment</textarea>
		
		<button class="comments_post"></button>
		<button class="comments_cancel">Cancel</button>
		<div class="comments_characters">450</div>
		<div class="comments_error">Something went wrong, please try again</div>		
	</div>
	
	<div class="track_clear"></div>
</div>

<!--Comments begins-->
<ul class="tracks_comments_container displayInline">
	<?php echo $comments; ?>
</ul>
<?php echo $pagination; ?>
<!--Comments ends-->

<!--Right column starts-->
<div class="music_cright_container displayInline">
	<div class="music_adv">
		<div class="music_adv_title">Advertisement</div>
	</div>
	
	<ul class="sidebar_list_v1">
		<?php echo $sidebar; ?>
	</ul>
</div>
<!--Right column ends-->

<script>
	current_script = "track";
	current_css = "track";

	loader.load("media/css/pages/track.css", "css");
	loader.load("media/javascript/pages/track.js", "javascript");
</script>