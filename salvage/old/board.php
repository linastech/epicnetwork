<?php defined('SYSPATH') or die('No direct script access.');

class Model_Board extends Model{
	
	public $user = false;
	
	/**
	* Set some basic data
	* @params array
	*/
	public function __construct($params = false){
		if(isset($params['user'])){
			$this->user = $params['user'];
		}
	}

	/**
	* Get header pictures
	* Mainly this function is divided in two sections
	* Where first section gets tracks/memes covers depending on settings
	* And then second part gets top 6 memes or tracks
	* All of the HTML is generated here and returned as html string
	* 
	* return array
	*/
	public function header_pictures($user_data){
		$html_data 	= array(
			"header" 	=> "",
			"top"		=> "",
			"settings"	=> ""
		);

		$header_shapes 	= $user_data->settings_header_show == "memes" ? 6 : 10;
		$section 		= $user_data->settings_header_show == "memes" ? "meme_upload" : "track_upload";
		$section_top 	= $user_data->settings_header_top == "memes" ? "meme_upload" : "track_upload";

		//first section begins where we get header covers
		//check if user picked images or should they be random
		if($user_data->settings_header_switch == "select"){
			$header_data = json_decode($user_data->settings_header_selected, true);

			foreach ($header_data as $key => $value) {
				$header_data[$key]	= array(
					"title"		=> "",
					"path"		=> $value
				);
			}

			reset($header_data);
		//get random images
		}else{
			//get user posted tracks/memes
			$header_data = Database::instance()
								->select(array("*"))
								->from("user_data", array($user_data->uuid, $section))
								->execute(true);

			if($header_data){
				$header_rows = array();
				foreach($header_data as $key => $value){
					$header_rows[] = $value[1];
					$table = $value[0][2];
				}
				
				$header_data = Database::instance()->select(array("*"))->from($table, $header_rows)->execute(false, true);

				if($user_data->settings_header_switch == "random")
					$header_data = Helper::shuffle_assoc($header_data);
				
			}
		}

		//generate covers html
		for ($i=1; $i <= $header_shapes; $i++) {
			if(!empty($header_data) && isset($header_data[key($header_data)])){

				$data = current($header_data);
				$link = 'meme/'.key($header_data);

				$html_data["header"] .= '
					<div class="myp_header_'.$user_data->settings_header_show.'hape_'.$i.' myp_header_shapes">
						<a href="'.$link.'" title="'.$data['title'].'">
							<img src="'.$data['path'].'" />
						</a>
					</div>
				';
 
				$html_data['settings'] .= '
					<div class="header_switch_select_box displayInline">
						<img src="'.$data['path'].'" />
					</div>
				';

				next($header_data);
			}else{
				$html_data["header"] .= '<div class="myp_header_'.$user_data->settings_header_show.'hape_'.$i.' myp_header_shapes"></div>';
				$html_data['settings'] .= '<div class="header_switch_select_box displayInline"><img src="" /></div>';
			}
		}


		//second section begins where we get top 6 covers/memes
		$top_data = Database::instance()->select(array("*"))->from("user_data", array($user_data->uuid, $section_top))->execute(true);

		//extract public posts
		if($top_data){
			$top_rows = array();
			foreach ($top_data as $key => $value) {
				$top_rows[] = $value[1];
				$table = $value[0][2];
			}

			//select tracks/memes data
			$top_data = Database::instance()->select(array("*"))->from($table, $top_rows)->execute(false, true);
			$top_counters = Database::instance()->select(array("*"))->from("counters", $top_rows)->execute(false, true);

			if($top_data){
				//since we basically got all of the user tracks/memes
				//we now need to get top 6 posts
				//there should be some kind of index created in the future
				uasort($top_counters, function($a, $b) {
					return $a['views'] < $b['views'];
				});
			}

		}

		for ($i=1; $i <= 6; $i++) {
			if(!empty($top_counters) && isset($top_data[key($top_counters)])){
				$data = $top_data[key($top_counters)];

				$html_data["top"] .= '
					<div class="content_header_count c'.$i.'">
						<a href="'.($user_data->settings_header_top == "memes" ? "meme" : "track").'/'.key($top_counters).'" class="myp_headertop_imgcontainer">
							<img src="'.$data['path_thumb'].'" />
						</a>';
						if($user_data->settings_header_top == "tracks"){
							$html_data["top"] .= '
								<div class="myp_headertop_overlay"></div>
								<button class="myp_headertop_play" data-id="'.key($top_counters).'"></button>
							';
						}
					$html_data["top"] .= '
						</div>
					';

				next($top_counters);
			}else{
				$html_data["top"] .= '<div class="content_header_count c'.$i.'"></div>';
			}
		}

		return $html_data;
	}
	
	/**
	* Retrieve data from `user_data` CF
	* Retrieve multiple rows then collect required data for my page user actions
	* @return mixed
	*/
	public function user_posts($user, $get){
		$html = array();

		foreach ($get as $key => $section) {
			$data = Database::instance()->select(array("*"))->from($section)->where("author_id", "=", $user->uuid)->execute();

			if(count($data) == 0){
				$html[$section]['html'] = "";
				$html[$section]['pagination'] = "";

				continue;
			}

			$i = 1;
			$html[$section] = array(
				"html" => '<ul class="myp_list_'.$section.'">',
				"pagination" => '
					<div class="myp_activity_pagination">
						<div class="myp_actions_pages">
							<span class="">1</span>
							out of
							<span class="">'.ceil(count($data) / 8).'</span>
						</div>
						
						<button class="myp_pagination_prev"></button>
						<button class="myp_pagination_next"></button>
					</div>'
			);

			foreach($data as $key => $value){
				switch ($section) {
					case 'memes':
						if($i > 8)
							continue;

						$html[$section]['html'] .= '
							<li class="displayInline" id="'.$key.'">
								<div class="memes_list_img_container">
									<a href="meme/'.$key.'">
										<img src="'.$value['path_thumb'].'" />
									</a>
								</div>
								<a class="memes_list_title textOverflow" href="meme/'.$key.'">'.$value['title'].'</a>
							</li>
						';
					break;

					case 'tracks':
						if($i > 8)
							continue;

						$class = $i % 2 == 1 ? "" : "myp_tracks1_v2";
						$html[$section]['html'] .= '
							<li class="myp_tracks1_li myp_tracks1 '.$class.'" >
								<div class="displayInline myp_tracks1_musicico"></div>
								<div class="displayInline textOverflow myp_tracks1_title">
									<a href="track/'.$key.'" >'.$value['title'].'</a>
								</div>
								<div class="displayInline textOverflow myp_tracks1_artist">'.$value['artists'].'</div>
								<div class="displayInline textOverflow myp_tracks1_length">'.$value['length'].'</div>
								<div class="displayInline myp_mtools_rate">
							';
							//add ratings
							for($star = 1; $star <= intval($value['rating']); $star++)
								$html[$section]['html'] .= '<div class="displayInline myp_mtools_rate_icon"></div>';
								
							$html[$section]['html'] .= '
								</div>
								<div class="myp_tracks1_tools displayInline">
									<button class="myp_mtools_like"></button>
									<button class="myp_mtools_dislike"></button>
									<button class="myp_mtools_comment"></button>
									<button class="myp_mtools_favourite"></button>
									<button class="myp_mtools_share"></button>
								</div>
							</li>';
					break;
					
					default:
					break;
				}

				$i++;
			}

			$html[$section]["html"] .= '</ul>';
		}
		return $html;
	}
	
	/**
	* Write something on the board
	* Writes in `user_data` CF
	*
	* @message string
	* @return HTML string
	*/
	public function share($message, $user){
		//build data
		$data = array(
			"date"		=> date("Y-m-d H:i:s"),
			"message"	=> $message
		);

		$id = Db::uuid(true);

		Database::instance()
			->insert("user_activity", $id)
			->values(array($id => json_encode($data)))
			->execute();

		Database::instance()
			->insert("counters", $id)
			->values(array(
				"views"		=> 0,
				"likes"		=> 0,
				"dislikes"	=> 0,
				"favourites"=> 0,
				"comments"	=> 0,
				"downloads"	=> 0
			))
			->execute();

		//TODO privacy
		Helper::add_activity("user_activity", $id, $user->uuid."_board-post", "post", $id);

		$data = array(
			array(
				array(
					0	=> null,
					1	=> "public",
					2	=> "user_activity",
					3	=> $id,
					4	=> $user->uuid."_board-post",
					5	=> "post",
					6	=> $user->uuid
				),
				$id
			)
		);

		return $this->retrieve_board($user, $data);
	}	
	
	/**
	* Retrieve data from `user_activity` CF for my page board
	* Uses render_board method to generat HTML
	* @return string
	*/
	public function retrieve_board($user, $timeline = false){
		$benchmark		= Profiler::start('My Page Board', __FUNCTION__);
		
		$html 			= false;
		$users_data 	= array();
		$counters_data 	= array();
		$post_data		= array();
		$events_data	= array();

		if(!$timeline)
			$timeline = Database::instance()
							->select(array("*"))
							->from("user_data", array($user->uuid, "board"))
							->slice("", "", 50, true)
							->execute(true);

		if($timeline){
			foreach ($timeline as $column => $values) {

				$users_data[$values[0][6]]	= $values[0][6];
				$counters_data[$values[1]]	= $values[1];
				$tables[$values[0][2]]	= $values[0][2];
				$events_data[$values[1]] = $values[1];

				if(isset($post_data[$values[0][2]])){
					$post_data[$values[0][2]][0][] = array($values[0][3]); //columns
					$post_data[$values[0][2]][1][] = $values[1]; //rows
				}else{
					$post_data[$values[0][2]] = array(
						array($values[0][3]), //columns
						array($values[1]) //rows
					);
				}
			}

			$users_data		= Database::instance()->select(array("*"))->from("users", $users_data)->execute(false, true);

			$counters_data	= Database::instance()->select(array("*"))->from("counters", $counters_data)->execute(false, true);
			$events_data	= Database::instance()->select(array("likes_".$user->uuid, "dislikes_".$user->uuid, "favorites_".$user->uuid))->from("events_data", $events_data)->execute(false, true);

			foreach ($post_data as $table => $values) {
				$post_data[$table] = Database::instance()->select($values[0])->from($table, $values[1])->execute(false, true);
			}

			$i = 1;
			foreach ($timeline as $event => $values) {				
				//some of the data might not exist, in that case continue
				try{
					//some of the data might not exist
					$users = $users_data[$values[0][6]];
					$counters = $counters_data[$values[1]];
					$data = $post_data[$values[0][2]][$values[1]];
				}catch(Exception $e){
					continue;
				}

				if($i > 5)
					break;
				$i++;

				switch ($values[0][5]) {
					case 'meme_upload':
						$html .= '
							<li>
								<div class="myp_board_header">
									<div class="myp_board_header_img">
										<img src="'.$users['profile_picture'].'" />
									</div>
									
									<div class="myp_board_header_info">
										'.$users['username'].' '.__("myp_board_".$values[0][5]).'
										<div class="smile_icon"></div> <span class="myp_board_likes" data-value="'.$counters['likes'].'">'.number_format($counters['likes']).'</span>
										<div class="comments_icon"></div> '.number_format($counters['comments']).'
										<time class="livetimestamp" datetime=""></time>
									</div>
								</div>
									
								<div class="myp_board_post_content">
									<div class="myp_board_meme_title textOverflow"><a href="meme/'.$values[1].'">'.$data['title'].'</a></div>
									<div class="myp_board_meme_description light_color textOverflow">'.substr($data['description'], 0, 50).(strlen($data['description']) > 50 ? "..." : "").'</div>
									<div class="myp_board_meme_container">
										<a href="meme/'.$values[1].'"><img src="'.$data['path'].'" /></a>
										<div class="myp_board_meme_icon"></div>
									</div>
								</div>
								
								<div class="myp_board_tools">
									<button class="board_tools_like '.($user && isset($events_data[$values[1]]['likes_'.$user->uuid]) ? "active" : "").'" data-id="'.$values[1].'"></button>
									<button class="board_tools_dislike '.($user && isset($events_data[$values[1]]['dislikes_'.$user->uuid]) ? "active" : "").'" data-id="'.$values[1].'"></button>
									<button class="board_tools_comment" data-id="'.$values[1].'"></button>
									<button class="board_tools_favourite '.($user && isset($events_data[$values[1]]['favorites_'.$user->uuid]) ? "active" : "").'" data-id="'.$values[1].'"></button>
									<button class="board_tools_share" data-id="'.$values[1].'"></button>
								</div>
							</li>
						';
					break;

					case 'track_upload':
						$html .= '
							<li>
								<div class="myp_board_header">
									<div class="myp_board_header_img">
										<img src="'.$users['profile_picture'].'" />
									</div>
									
									<div class="myp_board_header_info">
										'.$users['username'].' '.__("myp_board_".$values[0][5]).'
										<div class="smile_icon"></div> <span class="myp_board_likes" data-value="'.$counters['likes'].'">'.number_format($counters['likes']).'</span>
										<div class="comments_icon"></div> '.number_format($counters['comments']).'
										<time class="livetimestamp" datetime="'.$data['date'].'">'.Time::time_ago($data['date']).'</time>
									</div>
								</div>
									
								<div class="myp_board_post_content">
									<div class="myp_board_track_container">
										<img src="'.$data['path'].'" />
										<div class="myp_board_track_icon"></div>
										
										<div class="myp_headertop_overlay"></div>
										<button class="myp_headertop_play" data-id="'.$values[1].'">
									</div>

									<div class="myp_board_track_descriptionwrapper">
										<div class="myp_board_track_title textOverflow">'.$data['title'].'</div>
										<div class="myp_board_track_genre textOverflow">'.$data['category'].'</div>
										<div class="myp_board_track_description textOverflow">'.$data['description'].'</div>
									</div>
								</div>
								
								<div class="myp_board_tools">
									<button class="board_tools_like '.($user && isset($events_data[$values[1]]['likes_'.$user->uuid]) ? "active" : "").'" data-id="'.$values[1].'"></button>
									<button class="board_tools_dislike '.($user && isset($events_data[$values[1]]['dislikes_'.$user->uuid]) ? "active" : "").'" data-id="'.$values[1].'"></button>
									<button class="board_tools_comment" data-id="'.$values[1].'"></button>
									<button class="board_tools_favourite '.($user && isset($events_data[$values[1]]['favorites_'.$user->uuid]) ? "active" : "").'" data-id="'.$values[1].'"></button>
									<button class="board_tools_share" data-id="'.$values[1].'"></button>
								</div>
							</li>
						';
					break;

					case 'post':
						$html .= '
							<li>
								<div class="myp_board_header">
									<div class="myp_board_header_img">
										<img src="'.$users['profile_picture'].'" />
									</div>
									
									<div class="myp_board_header_info">
										'.$users['username'].' '.__("myp_board_".$values[0][5]).'
										<div class="smile_icon"></div> <span class="myp_board_likes" data-value="'.$counters['likes'].'">'.number_format($counters['likes']).'</span>
										<div class="comments_icon"></div> '.number_format($counters['comments']).'
										<time class="livetimestamp" datetime="'.$data['date'].'">'.Time::time_ago($data['date']).'</time>
									</div>
								</div>
									
								<div class="myp_board_post_content">
									'.$data['message'].'
								</div>
								
								<div class="myp_board_tools">
									<button class="board_tools_like '.($user && isset($events_data[$values[1]]['likes_'.$user->uuid]) ? "active" : "").'" data-id="'.$values[1].'"></button>
									<button class="board_tools_dislike '.($user && isset($events_data[$values[1]]['dislikes_'.$user->uuid]) ? "active" : "").'" data-id="'.$values[1].'"></button>
									<button class="board_tools_comment" data-id="'.$values[1].'"></button>
									<button class="board_tools_favourite '.($user && isset($events_data[$values[1]]['favorites_'.$user->uuid]) ? "active" : "").'" data-id="'.$values[1].'"></button>
									<button class="board_tools_share" data-id="'.$values[1].'"></button>
								</div>
							</li>
						';
					break;
				}
			}
		}

		if(!$html)
			$html .= '<div class="myp_board_empty">Here people will be able to see your posts, updates and activity</div>';

		Profiler::stop($benchmark);

		return $html;
	}

	/**
	* Generate HTML for user info popup in my page
	*/
	public function user_info_popup($user_data){
		$html = '
			<div class="myp_userinfo_wrapper">
				<div class="myp_userinfo_ptitle">Name</div>
				<div class="myp_userinfo_pinfo">'.$user_data->first_name.' '.$user_data->last_name.'</div>
			</div>

			<div class="myp_userinfo_wrapper">
				<div class="myp_userinfo_ptitle">Email Adress:</div>
				<div class="myp_userinfo_pinfo">'.$user_data->email.'</div>
			</div>

			<div class="myp_userinfo_wrapper">
				<div class="myp_userinfo_ptitle">Description</div>
				<div class="myp_userinfo_pinfo myp_userinfo_pdescription">
				'.$user_data->description.'
				</div>
			</div>

			<div class="myp_userinfo_wrapper">
				<div class="myp_userinfo_ptitle">Page link:</div>
				<div class="myp_userinfo_pinfo">
					<a class="my_page" href="'.$user_data->page_link.'"> '.str_replace("http://", "http://www.", Url::base(true, true)).$user_data->page_link.'</a>
				</div>
			</div>

			<div class="myp_userinfo_wrapper">
				<div class="myp_userinfo_ptitle">Gender: </div>
				<div class="myp_userinfo_pinfo">
					<div class="myp_userinfo_pinfo">'.$user_data->gender.'</div>
				</div>
			</div>

			<div class="myp_userinfo_wrapper">
				<div class="myp_userinfo_ptitle">Birth date: </div>
				<div class="myp_userinfo_pinfo">
					<div class="myp_userinfo_pinfo">'.$user_data->birth_day.'</div>
				</div>
			</div>

			<div class="myp_userinfo_wrapper">
				<div class="myp_userinfo_ptitle">Mobile phone: </div>
				<div class="myp_userinfo_pinfo">
					<div class="myp_userinfo_pinfo">'.$user_data->mobile_phone.'</div>
				</div>
			</div>

			<div class="myp_userinfo_wrapper">
				<div class="myp_userinfo_ptitle">Location: </div>
				<div class="myp_userinfo_pinfo">
					<div class="myp_userinfo_pinfo">'.$user_data->country.'</div>
				</div>
			</div>
		
		';

		return $html;
	}

	
	/**
	* Generate HTML for mixes section in my page
	* @return string
	*/
	public function get_mixes(){
		$data = Database::instance()->select(array("*"))->from("user_data", $this->user->uuid."_mixes")->execute();
		
		if(!$data)
			return '<li>Nothing was found</li>';
			
		$html = "";
		
		$item = 0;
		foreach($data as $key => $value){
			$value = json_decode($value, true);
			
			$class = $item++ % 2 == 1 ? "music_list_item_v2" : "";
			
			$html .='
			<li class="music_list_item '.$class.'" >
				<div class="music_list_block_icon "></div>
				<div class="music_list_block_title">'.$value['title'].'</div>
				<div class="music_list_block_name">'.$value['artist'].'</div>
				<div class="music_list_block_length">'.$value['length'].'</div>
				<div class="music_list_block_rate">
			';
			//add ratings
			for($i = 1; $i <= intval($value['rating']); $i++)
				$html .= '<div class="music_list_star"></div>';
				
			$html .='
				</div>
				<div class="music_list_block_tools">
					<button class="music_tools_like"></button>
					<button class="music_tools_dislike"></button>
					<button class="music_tools_comment"></button>
					<button class="music_tools_favourite"></button>
					<button class="music_tools_share"></button>
				</div>
			</li>'
			;
		}
		
		return $html;

	}
	
	/**
	* Generate HTML for blog-posts section in my page
	* @return string
	*/
	public function get_blog_posts(){
		$data = Database::instance()->select(array("*"))->from("user_data", $this->user->uuid."_blog-posts")->execute();
		
		if(!$data)
			return '<li>Nothing was found</li>';
			
		$html = "";
		
		foreach($data as $key => $value){
			$html .='
			<li class="music_list_item" >
				<div class="music_list_block_icon"></div>
				<div class="music_list_block_title">Vario (Original Mix)</div>
				<div class="music_list_block_name">Savant</div>
				<div class="music_list_block_length">3:48</div>
				<div class="music_list_block_rate">
					<div class="music_list_star"></div>
					<div class="music_list_star"></div>
					<div class="music_list_star"></div>
					<div class="music_list_star"></div>
					<div class="music_list_star"></div>
				</div>
				<div class="music_list_block_tools">
					<button class="music_tools_like"></button>
					<button class="music_tools_dislike"></button>
					<button class="music_tools_comment"></button>
					<button class="music_tools_favourite"></button>
					<button class="music_tools_share"></button>
				</div>
			</li>'
			;
		}
		
		return $html;
	}
	
	/**
	* Generate HTML for threads section in my page
	* @return string
	*/
	public function get_threads(){
		$data = Database::instance()->select(array("*"))->from("user_data", $this->user->uuid."_threads")->execute();
		
		if(!$data)
			return '<li>Nothing was found</li>';
			
		$html = "";
		
		foreach($data as $key => $value){
			$html .='
			<li class="music_list_item" >
				<div class="music_list_block_icon"></div>
				<div class="music_list_block_title">Vario (Original Mix)</div>
				<div class="music_list_block_name">Savant</div>
				<div class="music_list_block_length">3:48</div>
				<div class="music_list_block_rate">
					<div class="music_list_star"></div>
					<div class="music_list_star"></div>
					<div class="music_list_star"></div>
					<div class="music_list_star"></div>
					<div class="music_list_star"></div>
				</div>
				<div class="music_list_block_tools">
					<button class="music_tools_like"></button>
					<button class="music_tools_dislike"></button>
					<button class="music_tools_comment"></button>
					<button class="music_tools_favourite"></button>
					<button class="music_tools_share"></button>
				</div>
			</li>'
			;
		}
		
		return $html;
	}

	/**
	* Generate list for Recommended memes
	* @data array
	* @return array
	*/
	public function render_memes_list($data){
		$html = "";

		foreach($data as $meme => $value){
			
			$html .= '
				<li class="list_v2">
					<div class="memes_img_container_v2">
						<a href="meme/'.$meme.'/">
							<img src="'.$value['path'].'" />
						</a>
					</div>
					<a class="memes_title_v2" href="meme/'.$meme.'/"> '.$value['title'].'</a>
				</li>
			';
		}
		
		return $html;
	}
	
	//-------------------------------------------- Sidebar functions --------------------------------------------//
	
	public function sidebar_notifications_home($user_data){
		$actions = array(
			$user_data->uuid."_liked-memes",
			$user_data->uuid."_commented-memes",
			$user_data->uuid."_replied-memes"
		);
			
		$temp_data = Database::instance()->select(array("*"))->from("user_events", $actions)->slice("", "", 20, true)->execute();
		
		if(!$temp_data) return "";
		
		
		$data = array();
		foreach($temp_data as $array)
			$data = array_merge($data, $array);
			
		krsort($data);
		
		$data = array_slice($data, 0, 20);
			
		return $this->render_sidebar($data, "notifications");
		
	}
	
	/**
	* Get top popular items for various lists
	* Every top is contained in top table which is updated every 2hours or so
	* Every top list contains 100 items
	* 
	* @category string for example memes
	* @date_type string can be week, month, year
	* @date string is optional month/week of the year or full date if none is specified current date will be used
	* @amount int from 1 to 100
	*/
	public function sidebar_most_popular($category, $date_type, $date = null, $amount = 5){
		if($date == null && $date_type == "week")
			$date = date("W");
			
		if($date == null && $date_type == "month")
			$date = date("m");
			
		if($date == null && $date_type == "year")
			$date = date("Y-m-d");
			
		$data = Database::instance()->select(array("*"))->from("top", $category."_".$date_type."-".$date)->limit(5)->execute();
		
		if(!$data)
			return "";
			
		return $this->render_sidebar($data, "most_popular_home", null, "v1");
	}

	/**
	* Retrieves a list of reccomended memes or tracks depending on specified action
	* It retrieves last 50 latest items with same category
	* Then random 10 or more items are picked out and list is then generated
	*
	* @action string (memes || tracks)
	* @title string
	* @genre string
	* @return HTML string
	*/	
	public function sidebar_related($action, $title, $genre){
		$data = Database::instance()->select(array("*"))->from($action."_categories", $genre)->execute();
		
		if(!$data) return "";
		
		$retrieve = (count($data) < 14 ? count($data) : 14);
		$columns = array_rand($data, $retrieve);
		$columns = is_array($columns) ? $columns : array($columns);

		//now get those items randomly
		$data = Database::instance()->select(array("*"))->from($action, $columns)->execute();
		
		//in case we don't have enough items suffle what we have
		//i think it looks nicer when after refresh you see that something has changed
		$data = Helper::shuffle_assoc($data);

		return $this->render_sidebar($data, 'related');
	}
		
	/**
	* Render sidebar, this function will handle all sidebar versions
	* @data array this will be different for each version so it has to mach html requiments
	* @aditional_data array contains "views, comments, likes" and such, in some cases it cold be null, depends on sidebar style
	*
	* @style (v1, v2...)
	* @action string
	* @return HTML string
	*/
	public function render_sidebar($data, $action = null, $aditional = null, $style = "v1"){
		//here we will store HTML
		$html = "";
		
		switch($action){
			case 'notifications':
				foreach($data as $key => $value){
					$value = json_decode($data[$key], true);
					$html .= '
						<li>
							<a class="my_page" href="'.$value['user_page'].'">
								<img src="'.$value['user_picture'].'" />
							</a>
							
							<div class="home_noti_info">
								<a class="my_page home_noti_username" href="'.$value['user_page'].'"> '.$value['username'].' </a>
								<time class="home_noti_item light_color livetimestamp" datetime="'.$value['date'].'">'.Time::time_ago($value['date']).'</time>

								<div class="home_noti_action light_color">
									'.$value['action'].' 
									<a class="dark_color" href="'.$value['data']['post_url'].'">'.$value['title'].'</a>
								</div>
							</div>
						</li>
				';
				}				
			break;
			
			case 'related':
				foreach($data as $key => $value){
					$html .= '
					<li>
						<a href="meme/'.$key.'">
							<div class="sidebar_img_wrapper">
								<img src="'.$value['path_thumb'].'" />
							</div>
						</a>
						
						<div class="sidebar_info">
							<span class="sidebar_title"><a href="meme/'.$key.'">'.$value['title'].'</a></span>
							<span class="sidebar_footer">
								'.( isset($value['views']) ? $value['views'] : 0) .' | '.$value['category'].'
							</span>
						</div>
					</li>
					';
				}
			break;
			
			case ('most_popular' || 'most_popular_home'):
				foreach($data as $key => $value){
					$value = json_decode($value, true);
					$html .= '
						<li>
							<a href="meme/'.$value['key'].'">
								<div class="sidebar_img_wrapper">
									<img src="'.$value['path_thumb'].'" />
								</div>
							</a>
							
							<div class="sidebar_info">
								<span class="sidebar_title"><a href="meme/'.$key.'">'.ucfirst($value['title']).'</a></span>
								<span class="sidebar_footer">
					';
					//for home page render different info
					if($action == "most_popular_home")
						$html .= '
									'.$value['views'].' | 
									'.ucfirst($value['category']).'
								';
					else
						$html .= '
									<div class="sidebar_icon_left"></div> '.$item_views.' 
									<div class="sidebar_icon_right"></div> '.(isset($aditional['commentars'][$key]) ? $aditional['commentars'][$key] : "0").'
								';
						$html .='
								</span>
							</div>
						</li>
					';
				}
			break;
		}
		
		return $html;
	}
}
