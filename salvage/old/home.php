<?php defined('SYSPATH') or die('No direct script access.');

class Model_Home extends Model{
	private $data;
	
	public function featured($keyword, $type){
		//if empty string
		if(strlen($keyword) == 0) return false;
		$keyword = strtolower($keyword);
		
		$data = Database::instance()
			->select(array("*"))
			->from("home_page", $keyword[0]. "_".$type)
			->slice($keyword )
			->execute();
		//nothing was found
		if(!$data) return false;

		$list = "";
		$found = array();
		$i = 1;
		foreach($data as $value){
			if($i == 6) break;
			$value = json_decode($value, true);
			
			//if this hasn't been found yet add to the list
			if(!in_array($value['tag_name'], $found)){
				$found[] = $value['tag_name'];
				$list .= '<li genre="'.$value['tag_name'].'">'. $value['tag_name'] .'</li>';
			}
		}
		
		return $list;
	}
	
	//render search list
	public function featured_content_search($genre, $offset, $type){
		$type == "genre" ? $type = "featured_tracks" : $type = "featured_memes";
	
		$temp_data = Database::instance()
				->select(array("*"))
				->from("home_page", $type)
				->order_by("DESC")
				->execute();
		
		$data = array();
		$i = 1;
		//pull the stuff that we need
		foreach($temp_data as $key => $value){
			$genre_exp = explode("_", $key);

			if(isset($genre_exp[1]) && $genre_exp[1] == strtolower($genre)){
				if($i <= $offset)
					$data[$key] = $value;
				$i++;
			}
		}
		
		return array(
			"html" => $this->featured_content_render($data, $type),
			"pages" => ceil($i / $offset)
		);
	}

	//render featured content
	public function featured_content($offset, $action, $post = null){
		
		//last rendered item
		isset($post['last']) ? $start = $post['last'] : $start = "";
		
		if(isset($post['direction'])){
			$post['direction'] == "true" ? $reversed = true : $reversed = false;
		}else{
			$reversed = true;
		}
		
		$data = Database::instance()
			->select(array("*"))
			->from("home_page", $action)
			->slice($start, "", $offset, $reversed)
			->execute();
		
		if(!$reversed)
			krsort($data);
		
		return !$data ? "" : $this->featured_content_render($data, $action);
	}
	
	public function featured_content_render($data, $action){
		//render list
		$list = "";
		$margin = "";
		$i = 1;
		foreach($data as $key => $value){
			$value = json_decode($value, true); //all data is in json
			
			if($action == "featured_tracks"){
				$name = $value['name'].'<br />';
			}else{
				$name = "";
				//this should be done in a better way
				if($i == 1 || $i == 4 || $i == 7)
					$margin = "style='margin-left:9px;'";
				else 
					$margin = "";
			}
			
			$list .= '
			<li class="featured_meme" '.$margin.' id="'.$key.'">
				<div class="featured_image">
					<img src="'.$value['image'].'" />
				</div>
				
				<div class="featured_description">
					<div class="featured_title">
						'.$name.$value['title'].'
					</div>
					<div class="featured_info">
						'.number_format($value['likes']).' |
						'.$value['genre'].'
					</div>
				</div>
			</li>';
			$i++;
		}
		
		return $list;
	}
	

	
	public function render_list($action){
		$i = 1;
		$list = "";
		foreach($this->data as $value){
			$i++; 
			if($action == "update_left_c" && $i == 2) continue;
			if($i > 25) break; 
			
			//decode json string
			$value = json_decode($value, true);
			
			//check if it's a message
			if($value['action'] == "message")
				$message = '
					<div class="home_cleft_message is_message">'.$value['data'].'</div>
					<input type="hidden" class="home_hidden_message" value="'.$value['message'].'" />
				';
			else
				$message = '<div class="home_cleft_message">'.$value['data'].'</div>';
			
			//check if profile picture exists
			file_exists($value['user_picture']) ? $picture = $value['user_picture'] : $picture = "media/images/profile_picture.png";
			
			$list .= '
				<li>
					<img src="'.$picture.'" />
					<div class="home_cleft_title">
						<div class="home_cleft_title_username"><a href="'.$value['username'].'"> '.$value['username'].'</a>	</div>
						 <time class="home_cleft_title_date livetimestamp" datetime="'.$value['date'].'">'.date("Y-m-d H:i:s").'</time>
					</div><br /><br />
					'.$message.'
				</li>
			';
		}
		end($this->data);
		
		return array("html" => $list, "date" => key($this->data), "time" => date("Y-m-d H:i:s"));
	}
}

