<?php defined('SYSPATH') or die('No direct script access.');

class Controller_Forum extends Controller_Template {
	public $template = "main";
	public $user = false;

	//do some actions before any of the controllers has been called
    public function before(){
		parent::before();
		
		$auth = Auth::instance();
		
		if($auth->logged_in())
			$this->user = $auth->get_user();
			
		if($this->request->is_ajax())
			$this->auto_render = false;
	}

	/**
	* Forum Subjects 
	* This page acts as index page of the forum
	* 
	* return void
	*/ 
	public function action_subjects(){
		$view 				= View::factory("forum/forum");
		$forum 				= Model::factory("forum");
		$categories_list 	= "";
		$categories_names 	= "";

		$view->categories = $forum->retrieve_categories();

		//create threads rows select list
		$categories = Database::instance()->select(array("*"))->from("forum_categories", "categories")->execute();

		if($categories)
			foreach ($categories as $key => $name){
				$categories_list .= '<li data-value="'.$key.'">'.$key.'</li>';
				$categories_names .= '<li data-value="'.$name.'">'.$name.'</li>';
			}

		$categories_list .= '<li data-value="last">Last</li>';
		$categories_names .= '<li class="create_category_shortcut" data-value="action-add">+Add</li>';
		
		if($categories){
			reset($categories);
			$category_name = $categories[key($categories)];
		}else{
			$category_name = "";
		}

		$view->create_thread_rows 	= $categories_list;
		$view->add_category_names 	= $categories_names;
		$view->add_category_name 	= $category_name;

		$this->template->styles = array('media/css/pages/forum.css'=>'screen');
		$this->template->scripts = array('media/javascript/pages/forum.js');
		parent::render($view);
	}	

	/**
	* Forum Category
	* This page contains threads of a certain category
	* 
	* return void
	*/ 
	public function action_category(){
		$view 			= View::factory("forum/category");
		$category_name 	= $this->request->param("category");
		$subject_id 	= $this->request->param("subject_id");
		$forum 			= Model::factory("forum");


		//get data about subject
		$subject_data = Database::instance()->select(array($subject_id))->from("forum_categories", $category_name)->execute();
		$subject_data = json_decode($subject_data[$subject_id], true);
		$subject_data["category_id"] = $category_name;
		$subject_data["subject_id"] = $subject_id;

		$view->title 		= $subject_data['title'];
		$view->description 	= $subject_data['description'];
		$view->subject_data = $subject_data;

		$html_data = $forum->retrieve_threads($subject_id);

		$view->list = $html_data["html"];

		$this->template->styles = array('media/css/pages/forum.css'=>'screen');
		$this->template->scripts = array('media/javascript/pages/forum.js');
		parent::render($view);
	}

	/**
	* Forum Thread
	* 
	* return void
	*/ 
	public function action_thread(){
		$view 		= View::factory("forum/thread");
		$thread_id 	= $this->request->param("thread_id");

		//get thread data
		$data = Database::instance()->select(array("*"))->from("forum_threads", $thread_id)->execute();

		//get author data
		$author = Database::instance()->select(array("*"))->from("users", $data['author_id'])->execute();

		$data["author"] = $author;

		$view->data = $data;

		$this->template->styles = array('media/css/pages/forum.css'=>'screen');
		$this->template->scripts = array('media/javascript/pages/forum.js');
		parent::render($view);
	}

	/**
	* Create thread
	*
	* @return void
	*/
	public function action_create_thread(){
		if(!$this->request->is_ajax())
			return;

		$forum 			= Model::factory("forum");
		$post 			= $this->request->post();

		$response = $forum->create_thread($this->user, $post['thread_data']);

		echo json_encode($response);
	}

	/**
	* Create new forum category
	*
	* @return void
	*/
	public function action_create_category(){
		$post = $this->request->post();
		$row  = $post['row'];

		//retrieve all current categories
		$categories = Database::instance()->select(array("*"))->from("forum_categories", "categories")->execute();

		if($row == "last"){
			$categories[] = $post['title'];
		//add new category to any place in array
		}if($categories){

			$new = array();
			$inserted = false;

			foreach( $categories as $key => $value ) {

			    if( !$inserted && $key == $post['row'] ) {
			    	$new[$key] = $value;
					$new[ $post['row'] + 1] = $post['title'];

					$inserted = true;
			    }elseif($inserted){
					$new[$key + 1] = $value;
			    }else{
					$new[$key] = $value;
				}

			}

			$categories = $new;
		}else{
			$categories = array(1 => $post['title']);
		}

		//update categories list
		Database::instance()->insert("forum_categories", "categories")->values($categories)->execute();

		echo json_encode(array("key" => $post['title']));
	}

	/**
	* Create new forum category
	*
	* @return void
	*/
	public function action_create_subject(){
		$post = $this->request->post();

		$data = array(
			"title" 		=> $post['title'],
			"description" 	=> $post['desc'],
			"threads" 		=> "0",
			"comments" 		=> "0",
			"date"	 		=> date("Y-m-d H:i:s")
		);

		Database::instance()->insert("forum_categories", $post['category'])->values(array( time() => json_encode($data) ))->execute();
	}
}