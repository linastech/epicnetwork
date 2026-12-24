<div class="meme_left_column displayInline">
	<div class="meme_header_left">
		<h3><?php echo $meme['title']; ?></h3>
	</div>
	
	<div class="meme_header_right">
		<button class="meme_header_user_pic follow" id="<?php echo $meme['author_id']; ?>" >
			<img src="<?php echo $meme['user_data']['profile_picture']; ?>" />
		</button>
	</div>
	<img class="meme_image" src="<?php echo $meme['path']; ?>" />
	
	<div class="meme_footer">
		<div class="meme_footer_left">
			<span class="light_color">Uploaded by</span> 
			<a class="my_page dark_color" href="<?php echo $meme['user_data']['page_link']; ?>"><?php echo $meme['user_data']['username']; ?></a>
			<span class="light_color">on <?php echo Time::parse_date($meme['date']); ?></span><br />
			
			<p class="light_color meme_description"><?php echo $meme['description']; ?></p>
			<textarea class="meme_write_comment light_color write_comment"  id="<?php echo $meme_id; ?>" data-reply-id="null" >Leave a comment</textarea>
			
			<button class="comments_post"></button>
			<button class="comments_cancel">Cancel</button>
			<div class="comments_characters">450</div>
			<div class="comments_error">Something went wrong, please try again</div>
		</div>
		
		<div class="meme_footer_right">
			<div style="font-size:0;">
				<button id="<?php echo $meme_id; ?>" class="meme_dislike <?php echo $active_dislike; ?>"></button>
				<button id="<?php echo $meme_id; ?>" class="meme_like <?php echo $active_like; ?>"></button>
				
				<button class="meme_fav"></button>
				<button class="meme_download"></button>

				<button class="meme_share"></button>
			</div>

			<h3><?php echo $views; ?></h3>
			<p><span class="data-likes"><?php echo $likes ?></span> likes</p>
			<p><span class="data-dislikes"><?php echo $dislikes ?></span> dislikes</p>
			<p><?php echo $comments_c; ?> comments</p>
			<p><?php echo $favourites; ?> favourites</p>
			
			<a class="light_color" href="">report</a>
		</div>
	</div>
	
	<div class="meme_clear"></div>
	
	<ul class="memes_comments_container">
		<?php echo $comments; ?>
	</ul>
</div>

<!--Right column starts-->
<div class="meme_cright_container displayInline">
	<div class="music_adv">
		<div class="music_adv_title">Advertisement</div>
	</div>
	
	<ul class="sidebar_list_v1">
		<?php echo $sidebar; ?>
	</ul>
</div>
<!--Right column ends-->

<script>
	current_script = "meme";
	current_css = "meme";

	loader.load("media/css/pages/meme.css", "css");
	loader.load("media/javascript/pages/meme.js", "javascript");
</script>