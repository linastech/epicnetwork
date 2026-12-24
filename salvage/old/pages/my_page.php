<!--Header settings begins-->
<div class="myp_header_settings">
	<div class="myp_hsettings_header">
		<div class="displayInline myp_hsettings_title" >Header Settings</div>
		<button class="myp_hsettings_button active" id="header_setting">Header</button>
		<button class="myp_hsettings_button" id="most_popular_setting">Most Popular</button>

		<div class="myp_hsettings_info"></div>
	</div>
	<div class="myp_hcontent myp_hcontent_header">

		<div class="myp_hcontent_tab1_section1">
			<div class="myp_sett_show">Show</div>

			<div class="myp_sett_show_options displayInline">
				<input type="radio" name="header_show" class="myp_header_show" <?php echo ($user->settings_header_show == "memes" ? 'checked="1"' : ""); ?> value="memes" />
				Memes
			</div>

			<input type="radio" name="header_show" class="myp_header_show" <?php echo ($user->settings_header_show == "tracks" ? 'checked="1"' : ""); ?> value="tracks" />
			Tracks
		</div>

		<div class="myp_hcontent_tab2_section2">
			<div class="displayInline" style="margin-top: 32px; height:100%;">
				<div style="margin-bottom: 8px;">
					<input type="radio" name="header_switch" class="myp_header_switch" <?php echo ($user->settings_header_switch == "random" ? 'checked="1"' : ""); ?> value="random" />
					<span style="color:#848484;">Switch randomly</span>
				</div>

				<input type="radio" name="header_switch" class="myp_header_switch" <?php echo ($user->settings_header_switch == "freeze" ? 'checked="1"' : ""); ?> value="freeze" />
				Freeze
			</div>

			<div class="displayInline myp_header_switch_select">
				<div class="displayInline myp_header_switch_shuffle">
					<button class="myp_header_shuffle"></button>
					Shuffle
				</div>

				<input type="radio" name="header_switch" class="myp_header_switch" <?php echo ($user->settings_header_switch == "select" ? 'checked="1"' : ""); ?> value="select" />
				Select

				<div class="header_switch_select_container">
					<?php echo $settings_shapes; ?>
				</div>
			</div>
		</div>

		<div class="myp_hcontent_tab2_section3">
			<button class="myp_hcontent_save2" ></button>
			<button class="myp_hcontent_cancel2">Cancel</button>
		</div>
	</div>

	<!--Most popular settings -->
	<div class="myp_hcontent myp_hcontent_popular">
		<div class="myp_hcontent_tab2_section1">
			<div class="myp_sett_show">Show</div>

			<div class="myp_sett_show_options displayInline">
				<input type="radio" name="header_top_show" class="myp_top_show" <?php echo ($user->settings_header_top == "memes" ? 'checked="1"' : ""); ?> value="memes" />
				Memes
			</div>

			<input type="radio" name="header_top_show" class="myp_top_show"  <?php echo ($user->settings_header_top == "tracks" ? 'checked="1"' : ""); ?>value="tracks" />
			Tracks
		</div>

		<div class="myp_hcontent_tab2_section3">
			<button class="myp_hcontent_save2" ></button>
			<button class="myp_hcontent_cancel2">Cancel</button>
		</div>
	</div>
</div>
<!--Header settings ends-->

<div style="margin-bottom:80px; position:relative;">
	<div style="overflow:hidden;">
		<div class="myp_content_header_container <?php echo $user->settings_header_show; ?>">
			<?php echo $header_shapes; ?>
		</div>
	</div>

	<div class="content_header_count_container">
		<?php echo $header_top; ?>
	</div>
	
	<?php if($my_page): ?>
	<div class="myp_header_edit_button">
		<div class="myp_header_edit_icon"></div>
		Edit Settings
	</div>
	<?php endif;?>
</div>

<div class="myp_pro_header_container">
	<div class="myp_profile_picture_wrapper">
		<img class="myp_pro_header_picture" src="<?php echo $user->profile_picture; ?>" />
		<?php if($my_page): ?>
			<div class="myp_pro_pic_upload"></div>
		<?php endif;?>
	</div>
	
	<div class="myp_pro_header_title">
		<h3 title="<?php echo $user->username; ?> profile info"> <?php echo $user->username; ?></h3>
		<a class="my_page myp_all-<?=$page;?>" href="<?php echo $user->page_link; ?>">All</a>
		<a class="my_page myp_tracks-<?=$page;?>" href="<?php echo $user->page_link; ?>/tracks">Tracks</a>
		<a class="my_page myp_memes-<?=$page;?>" href="<?php echo $user->page_link; ?>/memes">Memes</a>
		<a class="my_page myp_mixes-<?=$page;?>" href="<?php echo $user->page_link; ?>/mixes">Mixes</a>
		<a class="my_page myp_blog-posts-<?=$page;?>" href="<?php echo $user->page_link; ?>/blog-posts">Blog Posts</a>
		<a class="my_page myp_threads-<?=$page;?>" href="<?php echo $user->page_link; ?>/threads">Threads</a>
	</div>
	
	<div class="myp_pro_actions_wrapper">
		<div class="myp_pro_description">
			<?php echo $user->description; ?>
		</div>

		<?php if($my_page): ?>
			<a href="settings" class="myp_button_editprofile"></a>
			<button class="myp_button_share"></button>
		<?php else:?>
			<button class="myp_button_follow <?php echo $following; ?>" id="<?php echo $user->uuid;?>" title="Follow <?php echo $user->username; ?>"></button><button class="myp_button_friend" title="Send friend request to <?php echo $user->username; ?>"></button>

			<a href="write-message-to/<?php echo $user->username; ?>" title="Send message to <?php echo $user->username; ?>" class="myp_button_message displayInline"></a>
			<button class="myp_button_share"></button>
		<?php endif;?>
	</div>
	
	<div class="myp_pro_header_rightc">
		<div class="myp_pro_stats">
			<div class="myp_pro_stats_top">+0</div>
			<div class="myp_pro_stats_footer myp_stats_followers">
				<span><?php echo $user->followers; ?></span>
				 Folowers
			</div>
		</div>
		<div class="myp_pro_stats">
			<div class="myp_pro_stats_top">+0</div>
			<div class="myp_pro_stats_footer">
				<span><?php echo $user->views; ?></span>
				 Views
			</div>
		</div>
		<div class="myp_pro_stats">
			<div class="myp_pro_stats_top">+0</div>
			<div class="myp_pro_stats_footer">
				<span><?php echo $user->plays; ?></span>
				 Plays
			</div>
		</div>
		
		<div class="myp_pro_search_container">
			<input type="text" value="Search" class="myp_pro_search"/>
			<button class="myp_pro_search_button"></button>
		</div>
	</div>
</div>


<div class="myp_content_container">
	<?php if(!isset($different_content)){?>

	<div class="myp_left_column_container ">
		<div class="myp_leftc_header">
			<div class="myp_leftc_write_container displayInline">
				<textarea type="text" class="myp_board_write" alt="Write something on your board...">Write something on your board...</textarea>

				<div class="myp_leftc_buttons">
					<button class="myp_board_share_cancel">Cancel</button>
					<button class="myp_board_share">&nbsp;</button>
				</div>
			</div>

			<div class="myp_board_view displayInline">
				<div class="myp_board_view_text">View</div>
				<div class="myp_board_arrow"></div>
				<ul>
					<li>You</li>
					<li>Friends</li>
					<li>Followers</li>
					<li>Public</li>
				</ul>
			</div>

			<?php if($my_page){ ?>
			<div class="myp_board_settings_button_container">
				<a href="board_settings" class="myp_board_settings_button"></a>
			</div>
			<?php }?>
		</div>

		<ul class="myp_board">
			<?php echo $board_html; ?>
		</ul>
	</div>
	
	<div class="myp_right_column_container">
		<?php if(!$list){?>
		<div class="myp_right_left_side"></div>
		<div class="myp_right_content">
			<p class="bnotice">
				Share your tracks, memes,a playlists, blog posts and threads<br />
				<a href="upload">Upload</a>
			</p>
		</div>
		<div class="myp_right_right_side"></div>
		<?php 
			}else{
				foreach($list as $key => $value){
					echo $value['pagination'];
					echo $value['html'];
				}
			}
		?>
	</div>
	
	<?php }elseif(isset($different_content)){
		echo '<div style="margin-left:20px; margin-top: 30px;">';
		echo $different_content;
		echo '</div>';
	}?>
</div>

<!--Page info popup-->
<div class="myp_userinfo_container">
	<div class="myp_userinfo_title">Page Info</div>
	<?php echo $user_info; ?>
	<div class="myp_userinfo_footer">
		<button class="myp_userinfo_close"><button>
	</div>
</div>

<script>
	current_script = "my-page";
	current_css = "my-page";
	
	loader.load("media/css/pages/my-page.css", "css");
	loader.load("media/javascript/pages/my-page.js", "javascript");
</script>