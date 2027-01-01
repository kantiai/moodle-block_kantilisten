<?php
// This file is part of Moodle - http://moodle.org/
//
// Moodle is free software: you can redistribute it and/or modify
// it under the terms of the GNU General Public License as published by
// the Free Software Foundation, either version 3 of the License, or
// (at your option) any later version.
//
// Moodle is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
// GNU General Public License for more details.
//
// You should have received a copy of the GNU General Public License
// along with Moodle.  If not, see <http://www.gnu.org/licenses/>.

/**
 * A button that reads the page aloud in the student's browser.
 *
 * @package    block_kantilisten
 * @copyright  2026 Kanti AI
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

/**
 * The block.
 */
class block_kantilisten extends block_base {
    /**
     * The name of the block.
     */
    public function init() {
        $this->title = get_string('title', 'block_kantilisten');
    }

    /**
     * Every page may have it.
     *
     * @return array
     */
    public function applicable_formats() {
        return ['all' => true];
    }

    /**
     * The button.
     *
     * @return stdClass
     */
    public function get_content() {
        if ($this->content !== null) {
            return $this->content;
        }
        $data = [
            'class' => 'kanti-listen-player',
            'data-kanti-wasm' => (new moodle_url('/blocks/kantilisten/js/kanti.wasm', ['v' => '105']))->out(false),
            'data-kanti-worker' => (new moodle_url('/blocks/kantilisten/js/worker.js', ['v' => '105']))->out(false),
            'data-kanti-skip' => '.modified, .activity-navigation, .completion-info, '
                . '.stickyfooter, #sticky-footer, [data-region="sticky-footer"]',
            'data-kanti-selector' => '#region-main [role=main], [role=main], main',
        ];
        foreach (['pause', 'resume', 'loading', 'playing', 'paused', 'finished', 'empty', 'failed'] as $word) {
            $data['data-kanti-' . $word] = get_string($word, 'block_kantilisten');
        }
        $button = ['type' => 'button', 'class' => 'kanti-listen-btn'];
        $this->page->requires->js(new moodle_url('/blocks/kantilisten/js/view.js'));
        $this->content = new stdClass();
        $this->content->footer = '';
        $this->content->text = html_writer::div(
            html_writer::tag('button', get_string('button', 'block_kantilisten'), $button + ['data-kanti-play' => '1']) .
            html_writer::tag('button', get_string('stop', 'block_kantilisten'), [
                'type' => 'button', 'class' => 'kanti-listen-btn kanti-listen-stop', 'data-kanti-stop' => '1', 'hidden' => 'hidden',
            ]) .
            html_writer::span('', 'kanti-listen-status', ['data-kanti-status' => '1', 'role' => 'status']),
            '',
            $data
        );
        return $this->content;
    }
}
