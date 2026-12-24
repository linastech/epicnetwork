<?php defined('SYSPATH') or die('No direct script access.');

class Model_Forum extends Model{

	/**
	* Retrieve and generate categories for forum home page
	*
	* @return html string
	*/
	public function retrieve_categories(){
		$html = "";

		$categories = Database::instance()->select(array("*"))->from("forum_categories", "categories")->execute();
		
		$subjects = Database::instance()->select(array("*"))->from("forum_categories", $categories)->execute();

		if($categories){
			//add categories
			foreach ($categories as $row => $category_name){
				$html .= '
					<div class="forums_header">'.$category_name.'</div>
					<ul class="forum_subjects">
				';

				//add subjects to the category
				if(isset($subjects[$category_name])){

					$i = 1;
					foreach ($subjects[$category_name] as $subject_id => $values) {
						$values = json_decode($values, true);
						if($i > 5)
							break;

						$html .= '
							<li class="'.($i % 2 == 1 ? "darker" : "").'">
								<div class="forums_list_title">
									<a href="forum/'.$category_name.'/'.$subject_id.'/'.strtolower($values['title']).'">'.$values['title'].'</a>
								</div>

								<div class="displayInline forums_list_message">'.$values['description'].'</div>
								<div class="displayInline forums_list_comments">Comments '.$values['comments'].'</div>
								<div class="displayInline forums_list_thread">Threads '.$values['threads'].'</div>
							</li>
						';

						$i++;
					}
				}

				$html .= '
					</ul>
				';
			}
		}

		return $html;
	}

	/**
	* Retrieve and generate threads list for category
	*
	* @return array
	*/
	public function retrieve_threads($subject_id, $pages = 10, $limit = 10, $offset = ""){
		$list_data = array(
			"html" 			=> "",
			"pagination" 	=> ""
		);

		//get list of threads
		$threads = Database::instance()->select(array("*"))->from("forum_index", $subject_id)->slice($offset, "", $limit)->execute();

		//get threads data
		$threads = Database::instance()->select(array("*"))->from("forum_threads", $threads)->execute();

		if($threads){
			$i = 1;
			
			//get users data
			$users = array();
			foreach ($threads as $key => $value) {
				$users[] = $value['author_id'];
			}

			$users = Database::instance()->select(array("*"))->from("users", $users)->execute();
			
			foreach ($threads as $key => $value) {
				$user = $users[$value['author_id']];

				$list_data["html"] .= '
					<li class="'.($i % 2 == 1 ? "darker" : "").'">
						<div class="forumsc_left textOverflow">
							<div class="forums_list_title">
							<a href="forum/thread/'.$key.'/'.strtolower(str_replace(" ", "-", $value['title'])).'">'.$value['title'].'</a>
						</div>
							<div class="displayInline forums_list_message">'.$value['description'].'</div>
						</div>

						<div class="forumsc_middle">
							<time class="formus_timeago livetimestamp" datetime="'.$value['time'].'">'.Time::time_ago($value['time']).'</time>
							<div class="formus_author">
								by 
								<a class="my_page" href="'.$user['page_link'].'"> '.$user['first_name'].' '.$user['last_name'].' </a>
							</div>
						</div>

						<div class="forumsc_right">
							<div class="displayInline forums_list_comments">Comments '.number_format($value['comments']).'</div>
							<div class="displayInline forums_list_thread">Likes '.number_format($value['likes']).'</div>
							<div class="displayInline forums_list_thread">Views '.number_format($value['views']).'</div>
						</div>
					</li>
				';

				$i++;
			}
		}

		return $list_data;
	}

	/**
	* Create thread
	*
	* return string
	*/
	public function create_thread($user_data, $data){
		$id = Helper::uuid1();

		$data = array(
			"title"				=> $data['title'],
			"description" 		=> $data['description'],
			"author_id"			=> $user_data->uuid,
			"views"				=> 0,
			"comments"			=> 0,
			"likes"				=> 0,
			"time"				=> date("Y-m-d H:i:s"),
			"tags"				=> json_encode(array()),
			"category_id"		=> $data['category_id'],
			"subject_id"		=> $data['subject_id']
		);

		//insert data
		Database::instance()->insert("forum_threads", $id)->values($data)->execute();

		//update index
		Database::instance()->insert("forum_index", $data['subject_id'])->values(array(time(true) => $id))->execute();

		//TODO this should be using counters
		//update subject statistics
		$subject = Database::instance()->select(array($data['subject_id']))->from("forum_categories", $data['category_id'])->execute();
		$subject = json_decode( $subject[$data['subject_id']], true );

		$subject['threads'] += 1;

		Database::instance()->insert("forum_categories", $data['category_id'])->values(array($data['subject_id'] => json_encode($subject)))->execute();		

		return true;
	}
}