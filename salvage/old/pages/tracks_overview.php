<div id="tracks_header">
	<div class="tracks_header_menu_container">
		<button class="tracks_header_menu_title"><div class="textOverflow">Top Artists</div></button>

		<ul class="tracks_header_menu_list">
			<li data-value="Top Artists">Top</li>
			<li data-value="Recommended">Recommended</li>
			<li data-value="Random">Random</li>
		</ul>
	</div>

	<div class="tracks_header_shape shape1">
		<a href="track/<?php echo $header[0][1]; ?>">
			<img src="<?php echo $header[0][0]; ?>" />
		</a>
	</div>
	
	<div class="tracks_header_shape shape2">
		<a href="track/<?php echo $header[1][1]; ?>">
			<img src="<?php echo $header[1][0]; ?>" />
		</a>
	</div>
	
	<div class="tracks_header_shape shape3">
		<a href="track/<?php echo $header[2][1]; ?>">
			<img src="<?php echo $header[2][0]; ?>" />
		</a>
	</div>

	<div class="tracks_header_block1">
		<div class="tracks_header_shape shape4">
			<a href="track/<?php echo $header[3][1]; ?>">
				<img src="<?php echo $header[3][0]; ?>" />
			</a>
		</div>
		<div class="tracks_header_shape shape5">
			<a href="track/<?php echo $header[4][1]; ?>">
				<img src="<?php echo $header[4][0]; ?>" />
			</a>
		</div>
	</div>

	<div class="tracks_header_shape shape6">
		<a href="track/<?php echo $header[5][1]; ?>">
			<img src="<?php echo $header[5][0]; ?>" />
		</a>
	</div>

	<div class="tracks_header_block2">
		<div class="tracks_header_shape shape7">
			<a href="track/<?php echo $header[6][1]; ?>">
				<img src="<?php echo $header[6][0]; ?>" />
			</a>
		</div>
		<div class="tracks_header_shape shape8">
			<a href="track/<?php echo $header[7][1]; ?>">
				<img src="<?php echo $header[7][0]; ?>" />
			</a>
		</div>
	</div>

	<div class="tracks_header_shape shape9">
		<a href="track/<?php echo $header[8][1]; ?>">
			<img src="<?php echo $header[8][0]; ?>" />
		</a>
	</div>
	<div class="tracks_header_shape shape10">
		<a href="track/<?php echo $header[9][1]; ?>">
			<img src="<?php echo $header[9][0]; ?>" />
		</a>
	</div>

	<div class="content_header_count_container"  style="bottom:-25px;">
		<?php echo $header_top; ?>
	</div>
</div>

<!--Left column starts-->
<div class="cleft_tracks_container displayInline">
	<div class="cleft_tracks_header">
		<h3>Music</h3>	
		<a href="tracks/overview" style="text-decoration:underline;">Overview</a>
		<a href="tracks/recommended">Recommended</a>
		<a href="tracks/top100">Top 100</a>
		
		<div style="float:right;">
			<a href="#">Artists</a>
			<a href="#">Tracks</a>
			<a href="#">Playlists</a>
		</div>
		
		<div class="cleft_tracks_searchv2">
			<input type="text" value="Search" class="cleft_tracks_search_input"/>
			<button class="cleft_tracks_search_button"></button>
		</div>
		
		<h4 style="margin-top:40px;">Most popular</h4>
	</div>
	
	<ul class="music_list_container">
		<?php if(isset($tracks)) echo $tracks; ?>
	</ul>
</div>
<!--Right column ends-->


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
	current_script = "tracks";
	current_css = "tracks";

	loader.load("media/css/pages/tracks.css", "css");
	loader.load("media/javascript/pages/tracks.js", "javascript");
</script>