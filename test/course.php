<?php
// A course with one page and the block on it. Run on the command line only.
define('CLI_SCRIPT', true);
require($argv[1] . '/config.php');
require_once($CFG->libdir . '/testing/generator/lib.php');
\core\session\manager::set_user(get_admin());
$make = new testing_data_generator();
$course = $make->create_course(['fullname' => 'Tea for beginners', 'shortname' => 'tea101']);
$page = $make->create_module('page', ['course' => $course->id, 'name' => 'Two cups of tea', 'intro' => '', 'contentformat' => FORMAT_HTML,
    'content' => '<p>Your tea is ready.<br>The <em>cup</em> is hot.</p><pre>do not read this code</pre><ul><li>First point.</li><li>Second point.</li></ul>']);
$make->create_block('kantilisten', ['parentcontextid' => context_course::instance($course->id)->id, 'showinsubcontexts' => 1,
    'pagetypepattern' => '*', 'defaultregion' => 'side-pre']);
echo $page->cmid, "\n";
