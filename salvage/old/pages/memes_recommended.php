<div class="cleft_memes_container displayInline" >
	<div class="cleft_memes_header">
		<h3>Memes</h3>	
		<a href="memes/overview">Overview</a>
		<a href="memes/recommended" style="text-decoration:underline;">Recommended</a>
		<a href="memes/top100" >Top 100</a>
		
		<div class="cleft_memes_search">
			<input type="text" value="Search for tracks, playlists, groups, people & more" class="cleft_memes_search_input"/>
			<button class="cleft_memes_search_button"></button>
		</div>
		
		<h4>Recommended</h4>
	</div>
	
	<ul class="memes_container_v2" >
		<?php if(isset($memes)) echo $memes; ?>
	</ul>
</div>

<!--Right column starts-->
<div class="memes_cright_container displayInline" style="margin-top:93px;">
	<div class="memes_adv">
		<div class="memes_adv_title">Advertisement</div>
	</div>
	
	<div class="memes_cright_navigation">
		Most Popular (show all) 
	</div>
	
	<ul class="sidebar_list_v1">
		<?php echo $sidebar; ?>
	</ul>
</div>
<!--Right column ends-->