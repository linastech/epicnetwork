<div class="upload_inprogress"></div>
<div class="upload_front_page_wrapper">
	<h3>Upload your music or memes</h3>
	
	<p>Important: You must own all of the rights for the content you upload or have a permission from the rights holders. (Show more)</p>
	
	<div class="upload_select"></div>
</div>

<div class="upload_meme_wrapper">
	<h3></h3>
	<p class="upl_link_meme upload_link">
		Link <a id="<?php echo $post_id; ?>" class="upload_link_meme" href="meme/<?php echo $post_id; ?>"> http://www.epicnetwork.com/meme/<?php echo $post_id; ?></a>
	</p>
	
	<div class="upload_section_left displayInline">
		<div class="upload_meme_bg">
			<img src="media/images/upload_meme_bg.jpg" />
		</div>
		
		<p class="meme_upload_notice">
			Important: You must own all of the rights for the tracks you upload or <br />
			have a permision from the rights holders. (show more)
		</p>
	</div>
	
	<div class="meme_upload_section_right input displayInline">
		<input type="text" class="um_title" value="Meme title" />

		<textarea class="meme_upload_description">Description</textarea>
			
		<div class="upload_meme_tags "></div>
		
		<div class="meme_upload_search_container"></div>
		
		<div class="meme_upload_download_wrapper">
			<div class="meme_download_container displayInline">
				Download
			</div>
			<select class="meme_download">
				<option selected="1" value="true">No</option>
				<option value="false" >Yes</option>
			</select>
		</div>
		
		<select class="meme_privacy">
			<option value="friends">Friends</option>
			<option value="followers">Followers</option>
			<option value="public" selected="1">Public</option>
			<option value="only-me" >Only Me</option>
			<option value="with-link" >With Link</option>
		</select>
	</div>
	
	<p class="meme_upload_terms">
		By uploading to EpicNetwork, you represent that your sounds and any related content you upload complies with SoundCloud's <a href="">Terms of <br />
		Use, Community Guidelines</a> and applicable law, and that you are authorised to publish this content on SoundCloud. If you upload content<br />
		that infringes any third party rights, you risk having your SoundCloud account terminated.<br />

		In case of doubt, please check our <a href="">information pages</a> before uploading.
	</p>
	
	<div class="meme_save_container">
		<button class="upload_save" id="save_meme">Save & Stream</button>
		<a class="upload_cancel" href="my-page" >Cancel</a>

		<p class="upload_error"></p>
	</div>
</div>

<div class="music_upload_wrapper">
	<h3></h3>
	<p class="upl_link_music upload_link">
		Link <a id="<?php echo $post_id; ?>" class="upload_link_track" href="track/<?php echo $post_id; ?>"> http://www.epicnetwork.com/track/<?php echo $post_id; ?></a>
	</p>
	
	<div class="music_upload_section_left">
		<div class="music_upload_progress">
			Uploading...
			<div class="music_upload_time_left"></div>
		</div>
		
		<div class="music_upload_bar_container"></div>
		
		<div class="music_upload_left_column">
			<div class="upload_track_cover_container">
				<img class="music_upload_bg" src="media/images/upload_musc_bg.png" />
			</div>
			<div class="music_browse"></div>
		</div>
	
		<div class="music_upload_right_column">
			<input class="track_title" type="text" value="Full track title" />
			
			<div class="upload_track_search_artist"></div>
			
			<input type="text" value="Track title" class="music_title" />
			
			<textarea class="track_description">Description</textarea>
			
			<div class="upload_music_tags" ></div>
			
			<div class="upload_music_genre"></div>
			
			<div class="upload_track_download_wrapper ">
				<div class="upload_track_download_container displayInline">
					Download
				</div>
				<select class="track_download">
					<option selected="1" value="true">No</option>
					<option value="false" >Yes</option>
				</select>
			</div>
			
			<select class="track_privacy">
				<option >Friends</option>
				<option >Followers</option>
				<option selected="1">public</option>
				<option >Only Me</option>
				<option >With Link</option>
			</select>
		</div>
		
		<p class="music_terms">
			By uploading to EpicNetwork, you represent that your sounds and any related content you upload complies with SoundCloud's <a href="">Terms of 
			Use, Community Guidelines</a> and applicable law, and that you are authorised to publish this content on SoundCloud. If you upload content 
			that infringes any third party rights, you risk having your SoundCloud account terminated.<br /><br />
			In case of doubt, please check our <a href="">information pages</a> before uploading<br />	
		</p>
		
	</div>
	
	<div class="music_upload_section_right">
		<p class="mr_title">More options</p>
		
		<input class="m_buy_link" value="Buy link" />
		<input class="m_link_title" value="Link title" />
		
		<input class="m_label" value="Record label" />
		<input class="m_label_link" value="Label page link" />
		
		<input class="m_bpm" value="BPM" />
		<select class="m_key" />
			<option value="key" selected="1">Key</option>
			<option >A</option>
			<option >Ab</option>
			<option >Abm</option>
			<option >Am</option>
			<option >Bb</option>
			<option >Bbm</option>
			<option >Bm</option>
			<option >C</option>
			<option >C#</option>
			<option >C#m</option>
			<option >Cm</option>
			<option >D</option>
			<option >Dm</option>
			<option >E</option>
			<option >Eb</option>
			<option >Ebm</option>
			<option >Em</option>
			<option >F</option>
			<option >F#</option>
			<option  >F#m</option>
			<option >Fm</option>
			<option >G</option>
			<option >Gm</option>
		</select>
		
		<p class="mr_notice">
			Important: You must own all of the rights for the tracks you upload or 
			have a permision from the rights holders. (show more)
		</p>
	</div>
	
	<button class="upload_save upload_save_music" id="save_music">Save & Stream</button>
	<a class="upload_cancel" href="my-page" style="margin-top:0px;">Cancel</a>

</div>


<script>
	current_script = "upload";
	current_css = "upload";

	loader.load("media/css/pages/upload.css", "css");
	loader.load("media/javascript/pages/upload.js", "javascript");
</script>